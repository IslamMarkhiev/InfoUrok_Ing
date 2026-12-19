"""Материалы (раздел 23 первого плана, раздел 28 второго плана).

GET    /api/materials
GET    /api/materials/{id}
POST   /api/materials
POST   /api/materials/{id}/files   — загрузка файлов материала
PUT    /api/materials/{id}
DELETE /api/materials/{id}

Фильтры: /api/materials?grade=5&type=presentation&subject=math
Мультивыбор: /api/materials?grade=5&grade=6 (внутри группы — ИЛИ, между группами — И).
"""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, Query, Request, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_current_user
from app.core.visitor import ensure_visitor_id, read_visitor_id
from app.database import get_db
from app.models import Material, MaterialFile, User
from app.schemas.material import (
    MaterialCreate,
    MaterialDetailOut,
    MaterialOut,
    MaterialStatsOut,
    MaterialUpdate,
)
from app.schemas.material_file import MaterialFileOut
from app.schemas.types import GradeSlug, MaterialTypeSlug, SubjectSlug
from app.services import material_file_service, material_service

router = APIRouter(prefix="/materials", tags=["materials"])


@router.get("", response_model=list[MaterialOut])
def list_materials(
    q: str | None = Query(default=None, max_length=200, description="Поиск по названию, описанию и автору"),
    grade: list[GradeSlug] | None = Query(default=None, description="Классы"),
    type: list[MaterialTypeSlug] | None = Query(default=None, description="Типы материалов"),
    subject: list[SubjectSlug] | None = Query(default=None, description="Предметы"),
    db: Session = Depends(get_db),
) -> list[Material]:
    """Список материалов с фильтрацией (доступен без авторизации)."""
    return material_service.list_materials(
        db,
        query=q,
        grades=grade,
        types=type,
        subjects=subject,
    )


@router.get("/{material_id}", response_model=MaterialDetailOut)
def get_material(material_id: int, db: Session = Depends(get_db)) -> Material:
    """Материал вместе со списком файлов (раздел 25 второго плана).

    Просмотр здесь не регистрируется: за это отвечает POST /materials/{id}/view,
    иначе одно открытие страницы учитывалось бы дважды (раздел 9).
    """
    return material_service.get_material(db, material_id)


@router.post("/{material_id}/view", response_model=MaterialStatsOut)
def register_material_view(
    material_id: int,
    request: Request,
    response: Response,
    user: User | None = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MaterialStatsOut:
    """Регистрирует просмотр материала (разделы 9, 10, 14, 29 второго плана).

    Повторные открытия тем же пользователем (или посетителем) в течение окна
    дедупликации не создают новых записей, поэтому счётчик не накручивается.
    """
    material = material_service.get_material(db, material_id)
    session_id = ensure_visitor_id(request, response)
    user_id = user.id if user else None

    material_service.register_view(db, material, user_id=user_id, session_id=session_id)
    return material_service.get_stats(db, material, user_id=user_id, session_id=session_id)


@router.get("/{material_id}/stats", response_model=MaterialStatsOut)
def get_material_stats(
    material_id: int,
    request: Request,
    user: User | None = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MaterialStatsOut:
    """Просмотры, скачивания и факт просмотра (разделы 13, 14, 29 второго плана)."""
    material = material_service.get_material(db, material_id)
    return material_service.get_stats(
        db,
        material,
        user_id=user.id if user else None,
        session_id=read_visitor_id(request),
    )


@router.post("", response_model=MaterialOut, status_code=status.HTTP_201_CREATED)
def create_material(
    payload: MaterialCreate,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> Material:
    """Публикация материала авторизованным пользователем."""
    return material_service.create_material(db, user, payload)


@router.put("/{material_id}", response_model=MaterialDetailOut)
def update_material(
    material_id: int,
    payload: MaterialUpdate,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> Material:
    """Изменение материала автором (раздел 23 первого плана, раздел 24 второго)."""
    material = material_service.get_material(db, material_id)
    return material_service.update_material(db, material, user, payload)


@router.post("/{material_id}/files", response_model=list[MaterialFileOut], status_code=status.HTTP_201_CREATED)
def upload_material_files(
    material_id: int,
    files: Annotated[list[UploadFile], File(description="Один или несколько файлов материала")],
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> list[MaterialFile]:
    """Загрузка файлов материала (разделы 6, 24, 28 второго плана).

    Формат и размер проверяются на сервере: расширение, MIME-тип, сигнатура файла,
    лимит размера. Файл сохраняется под безопасным именем (uuid).
    """
    material = material_service.get_material(db, material_id)
    return material_file_service.add_files(db, material, user, files)


@router.delete("/{material_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_material(
    material_id: int,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Удаление материала автором."""
    material = material_service.get_material(db, material_id)
    material_service.delete_material(db, material, user)
