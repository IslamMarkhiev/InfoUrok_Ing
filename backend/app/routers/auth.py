"""Аутентификация (раздел 16 ТЗ).

POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.config import SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS
from app.core.dependencies import get_current_user
from app.core.security import create_session_token
from app.database import get_db
from app.models import User
from app.schemas.auth import LoginIn, RegisterIn
from app.schemas.user import UserOut
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_session_cookie(response: Response, user: User) -> None:
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=create_session_token(user.id, SESSION_MAX_AGE_SECONDS),
        max_age=SESSION_MAX_AGE_SECONDS,
        httponly=True,
        samesite="lax",
        # Локальная разработка идёт по http, поэтому secure=False;
        # в production cookie обязательно должна быть secure
        secure=False,
        path="/",
    )


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterIn,
    response: Response,
    db: Session = Depends(get_db),
) -> User:
    """Создание аккаунта. При занятом email возвращается 409."""
    user = auth_service.register(db, payload)
    _set_session_cookie(response, user)
    return user


@router.post("/login", response_model=UserOut)
def login(
    payload: LoginIn,
    response: Response,
    db: Session = Depends(get_db),
) -> User:
    """Вход в аккаунт. При неверных данных возвращается 401."""
    user = auth_service.authenticate(db, payload)
    _set_session_cookie(response, user)
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> None:
    """Выход: cookie сессии удаляется."""
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")


@router.get("/me", response_model=UserOut | None)
def me(user: User | None = Depends(get_current_user)) -> User | None:
    """Текущий пользователь или null для гостя."""
    return user
