"""Избранные материалы (раздел 19 ТЗ)."""

from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, contains_eager

from app.models import Favorite, Material


def list_ids(db: Session, user_id: int) -> list[int]:
    statement = (
        select(Favorite.material_id)
        .where(Favorite.user_id == user_id)
        .order_by(Favorite.created_at.desc())
    )
    return list(db.scalars(statement).all())


def list_materials(db: Session, user_id: int) -> list[Material]:
    statement = (
        select(Material)
        .join(Favorite, Favorite.material_id == Material.id)
        .join(Material.author)
        .options(contains_eager(Material.author))
        .where(Favorite.user_id == user_id)
        .order_by(Favorite.created_at.desc())
    )
    return list(db.scalars(statement).unique().all())


def set_favorite(db: Session, user_id: int, material_id: int, is_favorite: bool) -> bool:
    """Добавляет или убирает материал из избранного и возвращает новое состояние."""
    if db.get(Material, material_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Материал не найден или был удалён",
        )

    existing = db.scalar(
        select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.material_id == material_id,
        )
    )

    if is_favorite and existing is None:
        db.add(Favorite(user_id=user_id, material_id=material_id))
        db.commit()
    elif not is_favorite and existing is not None:
        db.delete(existing)
        db.commit()

    return is_favorite
