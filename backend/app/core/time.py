"""Работа со временем: единый формат UTC для базы и API."""

from __future__ import annotations

from datetime import UTC, datetime


def utcnow() -> datetime:
    """Текущее время в UTC (без зависимости от часового пояса сервера)."""
    return datetime.now(UTC)


def to_iso_utc(value: datetime) -> str:
    """Дата в ISO-формате с суффиксом Z, как ожидает frontend."""
    if value.tzinfo is None:
        value = value.replace(tzinfo=UTC)
    return value.astimezone(UTC).isoformat().replace("+00:00", "Z")
