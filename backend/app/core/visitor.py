"""Идентификатор анонимного посетителя (разделы 10 и 12 второго плана).

Для неавторизованных пользователей просмотры и скачивания привязываются к
cookie `eduspace_visitor`, чтобы отличать разных посетителей и не создавать
бесконечные дубли при обновлении страницы.
"""

from __future__ import annotations

from uuid import uuid4

from fastapi import Request, Response

from app.config import VISITOR_COOKIE_MAX_AGE_SECONDS, VISITOR_COOKIE_NAME


def read_visitor_id(request: Request) -> str | None:
    value = request.cookies.get(VISITOR_COOKIE_NAME)
    if value and 8 <= len(value) <= 64:
        return value
    return None


def ensure_visitor_id(request: Request, response: Response) -> str:
    """Возвращает идентификатор посетителя, при необходимости устанавливая cookie."""
    existing = read_visitor_id(request)
    if existing:
        return existing

    visitor_id = uuid4().hex
    response.set_cookie(
        key=VISITOR_COOKIE_NAME,
        value=visitor_id,
        max_age=VISITOR_COOKIE_MAX_AGE_SECONDS,
        httponly=True,
        samesite="lax",
        # Локальная разработка идёт по http
        secure=False,
        path="/",
    )
    return visitor_id
