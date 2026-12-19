"""Зависимости FastAPI: текущий пользователь и обязательная авторизация."""

from __future__ import annotations

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config import SESSION_COOKIE_NAME
from app.core.security import read_session_token
from app.database import get_db
from app.models import User


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    """Пользователь из cookie-сессии или None для гостя."""
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if not token:
        return None

    user_id = read_session_token(token)
    if user_id is None:
        return None

    return db.get(User, user_id)


def require_current_user(user: User | None = Depends(get_current_user)) -> User:
    """Эндпоинты, доступные только авторизованным пользователям."""
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Требуется вход в аккаунт",
        )
    return user
