"""Декларативная база SQLAlchemy 2.0.

Модели не используют особенности SQLite, поэтому база легко переносится на PostgreSQL:
достаточно изменить `DATABASE_URL` (раздел 2 и 22 ТЗ).
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Общая база для всех моделей приложения."""
