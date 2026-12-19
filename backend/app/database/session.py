"""Подключение к базе данных и зависимость FastAPI для сессии."""

from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import DATABASE_URL

_connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=_connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False, future=True)


def _register_unicode_lower(target: Engine) -> None:
    """Учит SQLite сравнивать регистр не только в ASCII.

    Встроенный LOWER() в SQLite обрабатывает только латиницу, поэтому поиск
    «пифагора» не находил «Теорема Пифагора». Своя реализация использует
    Unicode-метод Python и не меняет остальную логику запросов.
    """

    @event.listens_for(target, "connect")
    def _create_lower(dbapi_connection, _connection_record) -> None:  # noqa: ANN001
        dbapi_connection.create_function(
            "lower",
            1,
            lambda value: value.lower() if isinstance(value, str) else value,
            deterministic=True,
        )


if DATABASE_URL.startswith("sqlite"):
    _register_unicode_lower(engine)


def get_db() -> Iterator[Session]:
    """Сессия базы данных на время обработки одного запроса."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
