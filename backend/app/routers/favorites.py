"""Избранное (раздел 19 ТЗ).

POST   /api/favorites/{material_id} — добавить в избранное
DELETE /api/favorites/{material_id} — убрать из избранного

Список избранного отдаёт `GET /api/profile/favorites` (раздел 24 ТЗ).
"""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_current_user
from app.database import get_db
from app.models import User
from app.schemas.favorite import FavoriteToggleOut
from app.services import favorite_service

router = APIRouter(prefix="/favorites", tags=["favorites"])


@router.post("/{material_id}", response_model=FavoriteToggleOut)
def add_favorite(
    material_id: int,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> FavoriteToggleOut:
    is_favorite = favorite_service.set_favorite(db, user.id, material_id, True)
    return FavoriteToggleOut(material_id=material_id, is_favorite=is_favorite)


@router.delete("/{material_id}", response_model=FavoriteToggleOut)
def remove_favorite(
    material_id: int,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
) -> FavoriteToggleOut:
    is_favorite = favorite_service.set_favorite(db, user.id, material_id, False)
    return FavoriteToggleOut(material_id=material_id, is_favorite=is_favorite)
