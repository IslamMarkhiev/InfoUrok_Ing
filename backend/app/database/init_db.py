r"""Создание базы SQLite и наполнение демонстрационными данными.

Первый план — раздел 22; второй план — разделы 33 и 40: seed создаёт материалы
с реальными файлами, историю просмотров и скачиваний, предмет «Ингушский язык».

Запуск из папки backend:
    ..\.venv\Scripts\python.exe -m app.database.init_db
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import timedelta
from pathlib import Path
from uuid import uuid4

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import (
    EXTENSION_MIME_TYPES,
    MATERIALS_UPLOAD_DIR,
    UPLOAD_DIR,
    UPLOAD_SUBDIRS,
    VIDEO_EXTENSIONS,
    VIDEOS_UPLOAD_DIR,
)
from app.core import demo_files
from app.core.security import hash_password
from app.core.time import utcnow
from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.models import Material, MaterialDownload, MaterialFile, MaterialView, User
from app.seed_data import (
    DEMO_PASSWORD,
    DEMO_USERS,
    DOWNLOAD_TARGETS,
    MATERIAL_FILES,
    MATERIALS,
    FileSeed,
)

VIDEO_PLACEHOLDER_NOTE = (
    "Демонстрационный файл-заглушка видео.\n"
    "Чтобы плеер воспроизводил видео, положите настоящий .mp4/.webm/.mov в "
    "backend/uploads/videos/ и пересоздайте базу или загрузите видео через форму создания материала.\n"
)

# Префикс имени файла-заглушки: по нему seed отличает заглушку от настоящего видео
PLACEHOLDER_PREFIX = "placeholder-"


def create_tables() -> None:
    Base.metadata.create_all(bind=engine)


def ensure_upload_dirs() -> None:
    """Папки локального файлового хранилища создаются вместе с базой (раздел 4)."""
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    for directory in UPLOAD_SUBDIRS:
        directory.mkdir(parents=True, exist_ok=True)
        (directory / ".gitkeep").touch(exist_ok=True)


def is_seeded(db: Session) -> bool:
    return (db.scalar(select(func.count(User.id))) or 0) > 0


def _build_pdf(path: Path, title: str) -> int:
    return demo_files.write_pdf_file(
        path,
        title,
        [
            "Демонстрационный файл платформы EduSpace",
            "Файл создан автоматически при инициализации базы данных.",
        ],
    )


def _build_docx(path: Path, title: str) -> int:
    return demo_files.write_docx_file(
        path,
        title,
        [
            "Демонстрационный документ платформы EduSpace.",
            "Содержимое создано автоматически для проверки загрузки и скачивания файлов.",
        ],
    )


def _build_xlsx(path: Path, title: str) -> int:
    return demo_files.write_xlsx_file(
        path,
        [["Материал", title], ["Файл", "демонстрационный"], ["Формат", "XLSX"]],
    )


def _build_pptx(path: Path, title: str) -> int:
    return demo_files.write_pptx_file(
        path,
        title,
        ["Демонстрационный слайд", "Файл создан автоматически"],
    )


def _build_text(path: Path, title: str) -> int:
    return demo_files.write_text_file(path, f"{title}\nДемонстрационный текстовый файл EduSpace.\n")


def _build_csv(path: Path, title: str) -> int:
    return demo_files.write_csv_file(path, [["Материал", title], ["Формат", "CSV"]])


def _build_zip(path: Path, title: str) -> int:
    return demo_files.write_zip_file(
        path,
        {"readme.txt": f"{title}\nДемонстрационный архив EduSpace.\n"},
    )


BUILDERS: dict[str, Callable[[Path, str], int]] = {
    "pdf": _build_pdf,
    "docx": _build_docx,
    "xlsx": _build_xlsx,
    "pptx": _build_pptx,
    "png": lambda path, _title: demo_files.write_png_file(path),
    # "gif": lambda path, _title: demo_files.write_gif_file(path),  # write_gif_file закомментирован
    "wav": lambda path, _title: demo_files.write_wav_file(path),
    "zip": _build_zip,
    "txt": _build_text,
    "csv": _build_csv,
}


def _find_real_video() -> Path | None:
    """Ищет настоящее видео в uploads/videos (раздел 33: инструкция для локального файла).

    Файлы-заглушки, которые создаёт seed, помечены префиксом `placeholder-`
    и пропускаются: иначе заглушка от предыдущего запуска выдавала себя за
    настоящий видеоурок (раздел 16 второго плана).
    """
    for candidate in sorted(VIDEOS_UPLOAD_DIR.glob("*")):
        if not candidate.is_file() or candidate.suffix.lower() not in VIDEO_EXTENSIONS:
            continue
        if candidate.name.startswith(PLACEHOLDER_PREFIX):
            continue
        head = candidate.read_bytes()[:16]
        # MP4/MOV: 'ftyp' со смещения 4, WebM: EBML-заголовок
        if head[4:8] == b"ftyp" or head[:4] == b"\x1aE\xdf\xa3":
            return candidate
    return None


def _store_demo_file(material: Material, seed: FileSeed, real_video: Path | None) -> MaterialFile:
    """Создаёт физический демо-файл и запись о нём в базе."""
    extension = Path(seed.original_name).suffix.lower()
    is_video = extension in VIDEO_EXTENSIONS
    prefix = PLACEHOLDER_PREFIX if is_video and real_video is None else ""
    stored_name = f"{prefix}{uuid4().hex}{extension}"
    directory = VIDEOS_UPLOAD_DIR if is_video else MATERIALS_UPLOAD_DIR
    target = directory / stored_name

    if is_video and real_video is not None:
        target.write_bytes(real_video.read_bytes())
    elif is_video:
        demo_files.write_video_placeholder(target, VIDEO_PLACEHOLDER_NOTE)
    else:
        builder = BUILDERS.get(seed.kind)
        if builder is None:
            raise ValueError(f"Нет генератора для вида файла «{seed.kind}»")
        builder(target, material.title)

    return MaterialFile(
        material_id=material.id,
        original_name=seed.original_name,
        stored_name=stored_name,
        file_path=f"{directory.name}/{stored_name}",
        mime_type=EXTENSION_MIME_TYPES.get(extension, "application/octet-stream"),
        extension=extension,
        file_size=target.stat().st_size,
    )


def _seed_events(
    db: Session,
    material: Material,
    *,
    views: int,
    downloads: int,
    file_ids: list[int],
    user_ids: list[int],
) -> None:
    """История просмотров и скачиваний материала (разделы 9-13 второго плана).

    Часть событий привязана к демо-пользователям (работает раздел «Просмотренные»),
    остальные — к синтетическим посетителям через session_id. Интервал между
    событиями больше окна дедупликации, поэтому история выглядит правдоподобно.
    """
    now = utcnow()

    for index in range(views):
        use_user = bool(user_ids) and index % 7 == 0
        db.add(
            MaterialView(
                material_id=material.id,
                user_id=user_ids[index % len(user_ids)] if use_user else None,
                session_id=None if use_user else f"seed-{material.id}-{index:05d}",
                created_at=now - timedelta(hours=7 * index + material.id % 24),
            )
        )

    if not file_ids:
        return

    for index in range(downloads):
        use_user = bool(user_ids) and index % 5 == 0
        db.add(
            MaterialDownload(
                material_id=material.id,
                file_id=file_ids[index % len(file_ids)],
                user_id=user_ids[index % len(user_ids)] if use_user else None,
                session_id=None if use_user else f"seed-dl-{material.id}-{index:05d}",
                created_at=now - timedelta(hours=11 * index + material.id % 24),
            )
        )


def seed_database(db: Session) -> bool:
    """Добавляет демо-данные: пользователей, материалы, файлы и историю событий."""
    if is_seeded(db):
        return False

    ensure_upload_dirs()
    password_hash = hash_password(DEMO_PASSWORD)
    now = utcnow()

    users = [
        User(
            first_name=seed.first_name,
            last_name=seed.last_name,
            email=seed.email,
            password_hash=password_hash,
            bio=seed.bio,
            city=seed.city,
            job=seed.job,
            organization=seed.organization,
        )
        for seed in DEMO_USERS
    ]
    db.add_all(users)
    db.flush()  # нужны id пользователей для авторства материалов

    materials = [
        Material(
            title=seed.title,
            description=seed.description,
            type=seed.type,
            subject=seed.subject,
            grade=seed.grade,
            author_id=users[seed.author_index].id,
            created_at=now - timedelta(days=seed.days_ago),
        )
        for seed in MATERIALS
    ]
    db.add_all(materials)
    db.flush()

    real_video = _find_real_video()
    user_ids = [user.id for user in users]

    for index, material in enumerate(materials):
        file_rows = [
            _store_demo_file(material, file_seed, real_video)
            for file_seed in MATERIAL_FILES.get(index, ())
        ]
        db.add_all(file_rows)
        db.flush()  # нужны id файлов для истории скачиваний

        _seed_events(
            db,
            material,
            views=MATERIALS[index].views,
            downloads=DOWNLOAD_TARGETS.get(index, 0),
            file_ids=[row.id for row in file_rows],
            user_ids=user_ids,
        )

    db.commit()
    return True


def init_database(with_seed: bool = True) -> None:
    create_tables()
    ensure_upload_dirs()
    with SessionLocal() as db:
        seeded = seed_database(db) if with_seed else False

    status = "добавлены демонстрационные данные" if seeded else "данные уже есть"
    print(f"База данных готова: {engine.url}, {status}")
    print(f"Файлы материалов: {UPLOAD_DIR}")


if __name__ == "__main__":
    init_database()
