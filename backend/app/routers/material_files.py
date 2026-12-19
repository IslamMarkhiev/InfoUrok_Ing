"""Файлы материалов (разделы 8, 15, 17, 28, 30 второго плана).

GET    /api/material-files/{file_id}          — метаданные файла
GET    /api/material-files/{file_id}/download — скачивание (регистрируется в material_downloads)
GET    /api/material-files/{file_id}/content  — просмотр/стриминг (без регистрации скачивания)
DELETE /api/material-files/{file_id}          — удаление, доступно только автору материала
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core import storage
from app.core.dependencies import get_current_user, require_current_user
from app.core.visitor import ensure_visitor_id
from app.database import get_db
from app.models import MaterialFile, User
from app.schemas.material_file import MaterialFileOut
from app.services import material_file_service

router = APIRouter(prefix="/material-files", tags=["material-files"])


def _file_response(file_row: MaterialFile, *, inline: bool) -> FileResponse:
    """Файл отдаётся потоково через backend (разделы 8, 16, 30).

    Starlette отдаёт Range-запросы (206) и корректно формирует имя файла
    с кириллицей (RFC 5987), поэтому видео можно смотреть и перематывать.
    """
    path = storage.resolve_stored_path(file_row.file_path)

    response = FileResponse(
        path,
        media_type=file_row.mime_type,
        filename=None if inline else file_row.original_name,
        content_disposition_type="inline" if inline else "attachment",
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@router.get("/{file_id}", response_model=MaterialFileOut)
def get_file(file_id: int, db: Session = Depends(get_db)) -> MaterialFile:
    """Метаданные файла (доступно без авторизации)."""
    return material_file_service.get_file(db, file_id)


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
) -> FileResponse:
    """Отдаёт файл и одновременно регистрирует скачивание (разделы 8, 12, 15)."""
    file_row = material_file_service.get_file(db, file_id)
    response = _file_response(file_row, inline=False)

    session_id = ensure_visitor_id(request, response)
    material_file_service.register_download(
        db,
        file_row,
        user_id=user.id if user else None,
        session_id=session_id,
    )

    return response


@router.get("/{file_id}/content")
def get_file_content(file_id: int, db: Session = Depends(get_db)) -> FileResponse:
    """Инлайн-выдача для плеера: просмотр не считается скачиванием (раздел 17)."""
    file_row = material_file_service.get_file(db, file_id)
    return _file_response(file_row, inline=True)


@router.delete("/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file(
    file_id: int,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Удаляет запись и физический файл; доступно только автору материала."""
    file_row = material_file_service.get_file(db, file_id)
    material_file_service.delete_file(db, file_row, user)
