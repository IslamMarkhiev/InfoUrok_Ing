"""Настройки backend.

Все параметры читаются из переменных окружения с безопасными значениями по умолчанию,
поэтому проект запускается локально без Docker, PostgreSQL и Redis (раздел 25 ТЗ).
"""

from __future__ import annotations

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Путь к файлу SQLite по умолчанию лежит рядом с пакетом приложения
DEFAULT_DATABASE_URL = f"sqlite:///{(BASE_DIR / 'app.db').as_posix()}"


def _read_env_file() -> None:
    """Читает backend/.env, если он есть: простого формата KEY=VALUE достаточно."""
    env_path = BASE_DIR / ".env"
    if not env_path.exists():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


_read_env_file()

DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)
SECRET_KEY = os.getenv("SECRET_KEY", "eduspace-dev-secret-change-me")
SESSION_COOKIE_NAME = os.getenv("SESSION_COOKIE_NAME", "eduspace_session")
SESSION_MAX_AGE_SECONDS = int(os.getenv("SESSION_MAX_AGE_SECONDS", "604800"))
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

API_PREFIX = "/api"

# ---------------------------------------------------------------------------
# Файлы материалов (второй этап): локальное хранилище и ограничения загрузки.
# Все правила по форматам собраны в этом блоке, чтобы их можно было менять
# в одном месте (разделы 3, 4, 7, 30 второго плана).
# ---------------------------------------------------------------------------

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
MATERIALS_UPLOAD_DIR = UPLOAD_DIR / "materials"
VIDEOS_UPLOAD_DIR = UPLOAD_DIR / "videos"
UPLOAD_SUBDIRS = (MATERIALS_UPLOAD_DIR, VIDEOS_UPLOAD_DIR)

# Размер одного файла: документы/изображения/архивы и отдельно видео
MAX_FILE_SIZE_BYTES = int(os.getenv("MAX_FILE_SIZE_MB", "50")) * 1024 * 1024
MAX_VIDEO_SIZE_BYTES = int(os.getenv("MAX_VIDEO_SIZE_MB", "200")) * 1024 * 1024
UPLOAD_CHUNK_SIZE_BYTES = 1024 * 1024

# Разрешённые форматы: документы, таблицы, презентации, изображения, аудио, архивы
DOCUMENT_EXTENSIONS: frozenset[str] = frozenset(
    {
        ".pdf",
        ".doc",
        ".docx",
        ".xls",
        ".xlsx",
        ".ppt",
        ".pptx",
        ".txt",
        ".rtf",
        ".csv",
        ".zip",
        ".rar",
        ".7z",
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
        ".gif",
        ".mp3",
        ".wav",
        ".ogg",
    }
)

# Видео хранится отдельно в uploads/videos и имеет собственный лимит размера
VIDEO_EXTENSIONS: frozenset[str] = frozenset({".mp4", ".webm", ".mov"})

ALLOWED_UPLOAD_EXTENSIONS: frozenset[str] = DOCUMENT_EXTENSIONS | VIDEO_EXTENSIONS

# Исполняемые и потенциально опасные форматы запрещены отдельным списком
FORBIDDEN_EXTENSIONS: frozenset[str] = frozenset(
    {
        ".exe",
        ".bat",
        ".cmd",
        ".com",
        ".msi",
        ".ps1",
        ".psm1",
        ".sh",
        ".bash",
        ".dll",
        ".so",
        ".jar",
        ".vbs",
        ".js",
        ".php",
        ".py",
        ".rb",
        ".pl",
        ".scr",
        ".pif",
        ".cpl",
        ".hta",
        ".lnk",
    }
)

# MIME-тип, который выставляется при отдаче файла (по расширению)
EXTENSION_MIME_TYPES: dict[str, str] = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".txt": "text/plain",
    ".rtf": "application/rtf",
    ".csv": "text/csv",
    ".zip": "application/zip",
    ".rar": "application/vnd.rar",
    ".7z": "application/x-7z-compressed",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
}

# Учёт событий (разделы 10, 12 второго плана)
VIEW_DEDUPLICATION_WINDOW_MINUTES = int(os.getenv("VIEW_DEDUPLICATION_WINDOW_MINUTES", "30"))
VISITOR_COOKIE_NAME = os.getenv("VISITOR_COOKIE_NAME", "eduspace_visitor")
VISITOR_COOKIE_MAX_AGE_SECONDS = int(os.getenv("VISITOR_COOKIE_MAX_AGE_SECONDS", "31536000"))

