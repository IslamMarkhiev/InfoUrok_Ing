"""Бизнес-логика приложения."""

from app.services import (
    auth_service,
    favorite_service,
    material_file_service,
    material_service,
    profile_service,
)

__all__ = [
    "auth_service",
    "favorite_service",
    "material_file_service",
    "material_service",
    "profile_service",
]
