"""Профиль пользователя (раздел 17-18 первого плана, разделы 34-36 второго).

GET /api/profile
PUT /api/profile
GET /api/profile/stats
GET /api/profile/materials
GET /api/profile/favorites
GET /api/profile/viewed
GET /api/profile/downloads
"""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_current_user
from app.database import get_db
from app.models import Material, User
from app.schemas.material import MaterialOut, MaterialViewedOut
from app.schemas.material_file import MaterialFileDownloadOut
from app.schemas.user import ProfileStatsOut, ProfileUpdate, UserOut
from app.services import (
    favorite_service,
    material_file_service,
    material_service,
    profile_service,
)

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=UserOut)
def get_profile(user: User = Depends(require_current_user)) -> User:
    """Профиль текущего пользователя."""
    return user


@router.put("", response_model=UserOut)
def update_profile(
    payload: ProfileUpdate,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> User:
    """Сохранение формы редактирования профиля (раздел 18 ТЗ)."""
    return profile_service.update_profile(db, user, payload)


@router.get("/materials", response_model=list[MaterialOut])
def list_my_materials(
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> list[Material]:
    """Материалы пользователя (раздел 20 ТЗ)."""
    return material_service.list_by_author(db, user.id)


@router.get("/favorites", response_model=list[MaterialOut])
def list_my_favorites(
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> list[Material]:
    """Избранные материалы пользователя (раздел 19 ТЗ)."""
    return favorite_service.list_materials(db, user.id)


@router.get("/stats", response_model=ProfileStatsOut)
def get_profile_stats(
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> ProfileStatsOut:
    """Счётчики профиля одним запросом (раздел 34 второго плана)."""
    return profile_service.get_stats(db, user)


@router.get("/viewed", response_model=list[MaterialViewedOut])
def list_my_viewed(
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> list[MaterialViewedOut]:
    """Просмотренные материалы: свежие — первыми (раздел 35 второго плана)."""
    return material_service.list_viewed(db, user.id)


@router.get("/downloads", response_model=list[MaterialFileDownloadOut])
def list_my_downloads(
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> list[MaterialFileDownloadOut]:
    """История скачиваний: материал, файл и дата (раздел 36 второго плана)."""
    rows = material_file_service.list_user_downloads(db, user.id)

    return [
        MaterialFileDownloadOut(
            material_id=row.material_id,
            material_title=row.material.title,
            file_id=row.file_id,
            file_name=row.file.original_name,
            downloaded_at=row.created_at,
        )
        for row in rows
    ]
