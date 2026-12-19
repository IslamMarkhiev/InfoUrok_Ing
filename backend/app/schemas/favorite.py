"""Схемы избранного (раздел 19 ТЗ)."""

from __future__ import annotations

from pydantic import BaseModel


class FavoriteToggleOut(BaseModel):
    material_id: int
    """Новое состояние: true — материал в избранном"""
    is_favorite: bool
