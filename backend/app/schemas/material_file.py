"""Схемы файлов материалов (разделы 5, 25 второго плана).

Внутренний путь `file_path` наружу не отдаётся: клиент работает только с id файла.
"""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_serializer

from app.core.time import to_iso_utc


class MaterialFileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    material_id: int
    original_name: str
    stored_name: str
    mime_type: str
    extension: str
    file_size: int
    created_at: datetime

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:
        return to_iso_utc(value)


class MaterialFileDownloadOut(BaseModel):
    """Информация о скачанном файле для истории загрузок (раздел 36)."""

    material_id: int
    material_title: str
    file_id: int
    file_name: str
    downloaded_at: datetime

    @field_serializer("downloaded_at")
    def serialize_downloaded_at(self, value: datetime) -> str:
        return to_iso_utc(value)
