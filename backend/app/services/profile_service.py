"""Профиль пользователя: счётчики и редактирование (разделы 17-18 ТЗ)."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Favorite, Material, User
from app.schemas.user import ProfileStatsOut, ProfileUpdate
from app.services import material_file_service, material_service


def update_profile(db: Session, user: User, payload: ProfileUpdate) -> User:
    for field, value in payload.model_dump().items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


def get_stats(db: Session, user: User) -> ProfileStatsOut:
    """Счётчики профиля: материалы, избранное, просмотренные, скачанные (раздел 34)."""
    materials = db.scalar(
        select(func.count(Material.id)).where(Material.author_id == user.id)
    )
    favorites = db.scalar(select(func.count(Favorite.id)).where(Favorite.user_id == user.id))

    return ProfileStatsOut(
        materials=materials or 0,
        favorites=favorites or 0,
        viewed=material_service.count_user_views(db, user.id),
        downloads=material_file_service.count_user_downloads(db, user.id),
    )
