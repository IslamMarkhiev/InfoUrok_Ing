"""Хеширование паролей и подписанная cookie-сессия (раздел 16 ТЗ).

Пароли хранятся только в виде bcrypt-хеша. Сессия — подписанный токен
(`user_id` + срок действия) в httpOnly cookie: без JWT-библиотек и без
дополнительных таблиц, но с проверкой подписи и срока жизни.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time

import bcrypt

from app.config import SECRET_KEY

# bcrypt корректно обрабатывает пароли длиной до 72 байт
BCRYPT_MAX_BYTES = 72


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        # Повреждённый или несовместимый хеш — вход отклоняется
        return False


def _sign(raw_payload: str) -> str:
    return hmac.new(SECRET_KEY.encode("utf-8"), raw_payload.encode("utf-8"), hashlib.sha256).hexdigest()


def create_session_token(user_id: int, max_age_seconds: int) -> str:
    payload = {"uid": user_id, "exp": int(time.time()) + max_age_seconds}
    raw = base64.urlsafe_b64encode(
        json.dumps(payload, separators=(",", ":")).encode("utf-8")
    ).decode("ascii").rstrip("=")
    return f"{raw}.{_sign(raw)}"


def read_session_token(token: str) -> int | None:
    """Возвращает id пользователя или None, если токен недействителен/просрочен."""
    if not token or "." not in token:
        return None

    raw, signature = token.rsplit(".", 1)
    if not hmac.compare_digest(signature, _sign(raw)):
        return None

    padded = raw + "=" * (-len(raw) % 4)
    try:
        payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")))
    except (ValueError, TypeError):
        return None

    if not isinstance(payload, dict):
        return None

    user_id = payload.get("uid")
    expires_at = payload.get("exp")
    if not isinstance(user_id, int) or not isinstance(expires_at, int):
        return None
    if expires_at < time.time():
        return None

    return user_id
