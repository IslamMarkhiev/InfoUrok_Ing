"""Локальное файловое хранилище материалов (разделы 4, 7, 30 второго плана).

Здесь собраны все проверки загрузки: расширение, MIME-тип, сигнатура файла,
ограничение размера и безопасное внутреннее имя. Физические файлы лежат в
`backend/uploads/materials` и `backend/uploads/videos`, а в SQLite хранится
только информация о файле.
"""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path
from typing import NamedTuple
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status

from app.config import (
    ALLOWED_UPLOAD_EXTENSIONS,
    EXTENSION_MIME_TYPES,
    FORBIDDEN_EXTENSIONS,
    MATERIALS_UPLOAD_DIR,
    MAX_FILE_SIZE_BYTES,
    MAX_VIDEO_SIZE_BYTES,
    UPLOAD_CHUNK_SIZE_BYTES,
    UPLOAD_DIR,
    VIDEO_EXTENSIONS,
    VIDEOS_UPLOAD_DIR,
)


class StoredFile(NamedTuple):
    """Результат успешного сохранения: то, что записывается в таблицу material_files."""

    original_name: str
    stored_name: str
    file_path: str  # относительно UPLOAD_DIR, например "materials/8f3c....pptx"
    mime_type: str
    extension: str
    file_size: int


def _is_zip_container(head: bytes) -> bool:
    return head.startswith((b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08"))


def _is_ole_document(head: bytes) -> bool:
    return head.startswith(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1")


def _is_mp4_like(head: bytes) -> bool:
    return head[4:8] == b"ftyp"


def _is_quicktime(head: bytes) -> bool:
    return head[4:8] in (b"ftyp", b"moov", b"mdat", b"wide", b"free", b"skip")


def _is_mp3(head: bytes) -> bool:
    return head.startswith(b"ID3") or head[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2")


# Проверка «магических» сигнатур: защищает от подмены расширения (раздел 30)
SIGNATURE_CHECKS: dict[str, Callable[[bytes], bool]] = {
    ".pdf": lambda head: head.startswith(b"%PDF"),
    ".docx": _is_zip_container,
    ".xlsx": _is_zip_container,
    ".pptx": _is_zip_container,
    ".zip": _is_zip_container,
    ".png": lambda head: head.startswith(b"\x89PNG\r\n\x1a\n"),
    ".jpg": lambda head: head.startswith(b"\xff\xd8\xff"),
    ".jpeg": lambda head: head.startswith(b"\xff\xd8\xff"),
    ".gif": lambda head: head.startswith((b"GIF87a", b"GIF89a")),
    ".webp": lambda head: head.startswith(b"RIFF") and head[8:12] == b"WEBP",
    ".wav": lambda head: head.startswith(b"RIFF") and head[8:12] == b"WAVE",
    ".mp3": _is_mp3,
    ".ogg": lambda head: head.startswith(b"OggS"),
    ".mp4": _is_mp4_like,
    ".mov": _is_quicktime,
    ".webm": lambda head: head.startswith(b"\x1aE\xdf\xa3"),
    ".rar": lambda head: head.startswith(b"Rar!\x1a\x07"),
    ".7z": lambda head: head.startswith(b"7z\xbc\xaf\x27\x1c"),
    ".rtf": lambda head: head.lstrip()[:5].lower() == b"{\\rtf",
    ".doc": _is_ole_document,
    ".xls": _is_ole_document,
    ".ppt": _is_ole_document,
}

# Текстовые форматы без сигнатуры проверяются только по расширению
EXTENSIONS_WITHOUT_SIGNATURE: frozenset[str] = frozenset({".txt", ".csv"})

# MIME-типы, которые браузер может прислать для конкретного расширения
MIME_ALIASES: dict[str, frozenset[str]] = {
    ".zip": frozenset(
        {"application/zip", "application/x-zip-compressed", "application/x-zip", "multipart/x-zip"}
    ),
    ".rar": frozenset(
        {
            "application/vnd.rar",
            "application/x-rar",
            "application/x-rar-compressed",
            "application/octet-stream",
        }
    ),
    ".7z": frozenset({"application/x-7z-compressed", "application/octet-stream"}),
    ".csv": frozenset({"text/csv", "application/csv", "text/plain", "application/vnd.ms-excel"}),
    ".txt": frozenset({"text/plain", "application/octet-stream"}),
    ".rtf": frozenset({"application/rtf", "text/rtf", "text/plain"}),
    ".doc": frozenset({"application/msword", "application/octet-stream"}),
    ".xls": frozenset({"application/vnd.ms-excel", "application/octet-stream"}),
    ".ppt": frozenset({"application/vnd.ms-powerpoint", "application/octet-stream"}),
    ".mov": frozenset({"video/quicktime", "video/mp4", "application/octet-stream"}),
    ".ogg": frozenset({"audio/ogg", "application/ogg", "video/ogg", "application/octet-stream"}),
    ".mp3": frozenset({"audio/mpeg", "audio/mp3", "application/octet-stream"}),
}


def sanitize_original_name(name: str | None) -> str:
    """Очищает имя от пути: `../`, `C:\\...`, слэши и управляющие символы."""
    if not name:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Не указано имя файла")

    cleaned = name.replace("\\", "/").split("/")[-1]
    cleaned = cleaned.replace("\x00", "").strip().strip(".")

    if not cleaned or cleaned in {".", ".."}:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Некорректное имя файла")

    return cleaned[:255]


def get_extension(name: str) -> str:
    return Path(name).suffix.lower()


def ensure_allowed_extension(extension: str) -> None:
    """Проверка расширения: запрещённые форматы и белый список (разделы 3, 30)."""
    if not extension:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "У файла нет расширения — такой формат не поддерживается",
        )
    if extension in FORBIDDEN_EXTENSIONS:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Файлы {extension} загружать нельзя",
        )
    if extension not in ALLOWED_UPLOAD_EXTENSIONS:
        allowed = ", ".join(sorted(ALLOWED_UPLOAD_EXTENSIONS))
        raise HTTPException(
            status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            f"Формат {extension} не поддерживается. Разрешены: {allowed}",
        )


def ensure_mime_matches(extension: str, client_mime: str | None) -> None:
    """Сверяет MIME-тип, присланный браузером, с ожидаемым для расширения."""
    if not client_mime or client_mime == "application/octet-stream":
        return

    expected = EXTENSION_MIME_TYPES.get(extension)
    if expected is None:
        return

    allowed = MIME_ALIASES.get(extension, frozenset({expected}))
    normalized = client_mime.split(";")[0].strip().lower()
    if normalized not in allowed and normalized != expected:
        raise HTTPException(
            status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            f"Тип файла ({normalized}) не соответствует расширению {extension}",
        )


def ensure_signature(head: bytes, extension: str) -> None:
    """Проверка содержимого файла: расширение не должно быть подделано."""
    if extension in EXTENSIONS_WITHOUT_SIGNATURE:
        return

    checker = SIGNATURE_CHECKS.get(extension)
    if checker is None:
        return

    if not checker(head):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Содержимое файла не соответствует формату {extension}",
        )


def size_limit_for(extension: str) -> int:
    return MAX_VIDEO_SIZE_BYTES if extension in VIDEO_EXTENSIONS else MAX_FILE_SIZE_BYTES


def target_directory(extension: str) -> Path:
    return VIDEOS_UPLOAD_DIR if extension in VIDEO_EXTENSIONS else MATERIALS_UPLOAD_DIR


def save_upload(upload: UploadFile) -> StoredFile:
    """Сохраняет загруженный файл под безопасным именем и возвращает метаданные.

    Файл пишется потоково (чанками), поэтому большие видео не попадают в память.
    """
    original_name = sanitize_original_name(upload.filename)
    extension = get_extension(original_name)
    ensure_allowed_extension(extension)
    ensure_mime_matches(extension, upload.content_type)

    directory = target_directory(extension)
    directory.mkdir(parents=True, exist_ok=True)

    stored_name = f"{uuid4().hex}{extension}"
    target = directory / stored_name
    limit = size_limit_for(extension)

    written = 0
    signature_checked = False

    try:
        with target.open("wb") as destination:
            while True:
                chunk = upload.file.read(UPLOAD_CHUNK_SIZE_BYTES)
                if not chunk:
                    break

                if not signature_checked:
                    ensure_signature(chunk[:16], extension)
                    signature_checked = True

                written += len(chunk)
                if written > limit:
                    raise HTTPException(
                        status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        f"Файл больше допустимого размера ({limit // (1024 * 1024)} МБ)",
                    )

                destination.write(chunk)
    except HTTPException:
        target.unlink(missing_ok=True)
        raise
    except OSError as error:
        target.unlink(missing_ok=True)
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "Не удалось сохранить файл на сервере",
        ) from error
    finally:
        upload.file.close()

    if written == 0:
        target.unlink(missing_ok=True)
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Файл пустой")

    return StoredFile(
        original_name=original_name,
        stored_name=stored_name,
        file_path=f"{directory.name}/{stored_name}",
        mime_type=EXTENSION_MIME_TYPES.get(extension, "application/octet-stream"),
        extension=extension,
        file_size=written,
    )


def resolve_stored_path(file_path: str) -> Path:
    """Возвращает путь к файлу, гарантируя, что он находится внутри uploads/."""
    root = UPLOAD_DIR.resolve()
    candidate = (root / file_path).resolve()

    if not candidate.is_relative_to(root) or not candidate.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Файл не найден на сервере")

    return candidate


def delete_stored_file(file_path: str) -> None:
    """Удаляет физический файл, если он существует (раздел 28)."""
    root = UPLOAD_DIR.resolve()
    candidate = (root / file_path).resolve()

    if candidate.is_relative_to(root) and candidate.is_file():
        candidate.unlink(missing_ok=True)
