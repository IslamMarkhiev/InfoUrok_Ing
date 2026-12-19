"""Схемы материалов (раздел 23 первого плана, разделы 13, 25, 26 второго плана)."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_serializer

from app.core.time import to_iso_utc
from app.schemas.material_file import MaterialFileOut
from app.schemas.types import GradeSlug, MaterialTypeSlug, SubjectSlug
from app.schemas.user import AuthorOut


class MaterialOut(BaseModel):
    """Карточка материала в списках и каталоге."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    # Ответы терпимы к значениям прежнего каталога: после сокращения справочников
    # старые записи в базе не должны приводить к ошибке 500. Строгая проверка
    # значений осталась во входных схемах (MaterialCreate / MaterialUpdate).
    type: str
    subject: str
    grade: str
    author_id: int
    author: AuthorOut
    created_at: datetime
    views: int
    files_count: int = 0
    downloads_count: int = 0

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:
        return to_iso_utc(value)


class MaterialDetailOut(MaterialOut):
    """Страница материала: карточка плюс список файлов (раздел 25)."""

    files: list[MaterialFileOut] = []


class MaterialStatsOut(BaseModel):
    """Статистика материала (разделы 13, 14, 29 второго плана)."""

    views: int
    downloads: int
    is_viewed: bool


class MaterialViewedOut(MaterialOut):
    """Материал в разделе «Просмотренные» с датой последнего просмотра (раздел 35)."""

    viewed_at: datetime

    @field_serializer("viewed_at")
    def serialize_viewed_at(self, value: datetime) -> str:
        return to_iso_utc(value)


class MaterialCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=20, max_length=4000)
    type: MaterialTypeSlug
    subject: SubjectSlug
    grade: GradeSlug


class MaterialUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, min_length=20, max_length=4000)
    type: MaterialTypeSlug | None = None
    subject: SubjectSlug | None = None
    grade: GradeSlug | None = None
