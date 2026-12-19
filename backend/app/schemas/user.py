"""Пользователь и профиль (разделы 17-18 ТЗ)."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_serializer

from app.core.time import to_iso_utc

# Простая проверка формата email без дополнительных зависимостей
EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$"


class AuthorOut(BaseModel):
    """Краткие данные автора внутри материала."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    job: str
    organization: str
    avatar: str | None = None


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: str
    avatar: str | None = None
    bio: str
    city: str
    job: str
    organization: str
    created_at: datetime

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:
        return to_iso_utc(value)


class ProfileUpdate(BaseModel):
    """Форма редактирования профиля (раздел 18 ТЗ)."""

    model_config = ConfigDict(str_strip_whitespace=True)

    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    bio: str = Field(default="", max_length=1000)
    city: str = Field(default="", max_length=120)
    job: str = Field(default="", max_length=160)
    organization: str = Field(default="", max_length=200)


class ProfileStatsOut(BaseModel):
    """Счётчики профиля (раздел 17 первого плана, раздел 34 второго плана)."""

    materials: int
    favorites: int
    viewed: int
    downloads: int
