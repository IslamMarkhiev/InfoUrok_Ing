"""Файлы материалов: загрузка, удаление и регистрация скачиваний.

Разделы 4-8, 15, 28, 30 второго плана.
"""

from __future__ import annotations

from collections.abc import Sequence

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core import storage
from app.models import Material, MaterialDownload, MaterialFile, User


def list_for_material(db: Session, material_id: int) -> list[MaterialFile]:
    statement = (
        select(MaterialFile)
        .where(MaterialFile.material_id == material_id)
        .order_by(MaterialFile.id)
    )
    return list(db.scalars(statement).all())


def get_file(db: Session, file_id: int) -> MaterialFile:
    file_row = db.get(MaterialFile, file_id)
    if file_row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Файл не найден")
    return file_row


def ensure_material_author(material: Material, user: User) -> None:
    if material.author_id != user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "Работать с файлами материала может только его автор",
        )


def add_files(
    db: Session,
    material: Material,
    user: User,
    uploads: Sequence[UploadFile],
) -> list[MaterialFile]:
    """Загружает один или несколько файлов материала (разделы 6, 28)."""
    ensure_material_author(material, user)

    if not uploads:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Не выбрано ни одного файла")

    created: list[MaterialFile] = []
    try:
        for upload in uploads:
            stored = storage.save_upload(upload)
            file_row = MaterialFile(
                material_id=material.id,
                original_name=stored.original_name,
                stored_name=stored.stored_name,
                file_path=stored.file_path,
                mime_type=stored.mime_type,
                extension=stored.extension,
                file_size=stored.file_size,
            )
            db.add(file_row)
            created.append(file_row)

        db.commit()
    except Exception:
        db.rollback()
        # При ошибке не оставляем «осиротевшие» файлы на диске
        for file_row in created:
            storage.delete_stored_file(file_row.file_path)
        raise

    for file_row in created:
        db.refresh(file_row)
    return created


def delete_file(db: Session, file_row: MaterialFile, user: User) -> None:
    """Удаляет файл: доступно только автору материала (разделы 28, 30)."""
    ensure_material_author(file_row.material, user)

    storage.delete_stored_file(file_row.file_path)
    db.delete(file_row)
    db.commit()


def register_download(
    db: Session,
    file_row: MaterialFile,
    *,
    user_id: int | None,
    session_id: str | None,
) -> None:
    """Регистрирует скачивание файла (разделы 12, 15)."""
    db.add(
        MaterialDownload(
            material_id=file_row.material_id,
            file_id=file_row.id,
            user_id=user_id,
            session_id=session_id,
        )
    )
    db.commit()


def count_downloads(db: Session, material_id: int) -> int:
    return db.scalar(
        select(func.count(MaterialDownload.id)).where(
            MaterialDownload.material_id == material_id
        )
    ) or 0


def count_user_downloads(db: Session, user_id: int) -> int:
    return db.scalar(
        select(func.count(MaterialDownload.id)).where(MaterialDownload.user_id == user_id)
    ) or 0


def list_user_downloads(db: Session, user_id: int, limit: int = 100) -> list[MaterialDownload]:
    """История скачиваний пользователя, свежие — первыми (раздел 36)."""
    statement = (
        select(MaterialDownload)
        .where(MaterialDownload.user_id == user_id)
        .order_by(MaterialDownload.created_at.desc())
        .limit(limit)
    )
    return list(db.scalars(statement).all())
