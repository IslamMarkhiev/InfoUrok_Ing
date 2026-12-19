"""Схемы Pydantic (валидация запросов и формат ответов)."""

from app.schemas.auth import LoginIn, RegisterIn
from app.schemas.favorite import FavoriteToggleOut
from app.schemas.material import (
    MaterialCreate,
    MaterialDetailOut,
    MaterialOut,
    MaterialStatsOut,
    MaterialUpdate,
    MaterialViewedOut,
)
from app.schemas.material_file import MaterialFileDownloadOut, MaterialFileOut
from app.schemas.user import AuthorOut, ProfileStatsOut, ProfileUpdate, UserOut

__all__ = [
    "AuthorOut",
    "FavoriteToggleOut",
    "LoginIn",
    "MaterialCreate",
    "MaterialDetailOut",
    "MaterialFileDownloadOut",
    "MaterialFileOut",
    "MaterialOut",
    "MaterialStatsOut",
    "MaterialUpdate",
    "MaterialViewedOut",
    "ProfileStatsOut",
    "ProfileUpdate",
    "RegisterIn",
    "UserOut",
]
