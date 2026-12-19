"""Материалы: выборка с фильтрами и создание/изменение (разделы 10, 23 ТЗ)."""

from __future__ import annotations

from collections.abc import Sequence
from datetime import datetime, timedelta

from fastapi import HTTPException, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session, contains_eager, selectinload

from app.catalog import GRADE_LABELS, SUBJECT_LABELS, TYPE_LABELS
from app.config import VIEW_DEDUPLICATION_WINDOW_MINUTES
from app.core import storage
from app.core.time import utcnow
from app.models import Material, MaterialView, User
from app.schemas.material import MaterialCreate, MaterialStatsOut, MaterialUpdate, MaterialViewedOut
from app.services import material_file_service


def _base_statement() -> Select[tuple[Material]]:
    # Автор вытягивается тем же запросом: он нужен и для поиска, и для ответа
    return (
        select(Material)
        .join(Material.author)
        .options(contains_eager(Material.author))
        .order_by(Material.created_at.desc(), Material.id.desc())
    )


def _labels_matching(query: str, registry: dict[str, str]) -> list[str]:
    """Slug-значения, подписи которых содержат поисковую строку.

    Благодаря этому поиск «математика» находит материалы предмета maths,
    как и во frontend-фильтрации первого этапа.
    """
    return [value for value, label in registry.items() if query in label.lower()]


def list_materials(
    db: Session,
    *,
    query: str | None = None,
    grades: Sequence[str] | None = None,
    types: Sequence[str] | None = None,
    subjects: Sequence[str] | None = None,
) -> list[Material]:
    statement = _base_statement()

    if query and query.strip():
        needle = query.strip().lower()
        pattern = f"%{needle}%"
        conditions = [
            func.lower(Material.title).like(pattern),
            func.lower(Material.description).like(pattern),
            func.lower(User.first_name).like(pattern),
            func.lower(User.last_name).like(pattern),
        ]

        for registry, column in (
            (GRADE_LABELS, Material.grade),
            (TYPE_LABELS, Material.type),
            (SUBJECT_LABELS, Material.subject),
        ):
            matches = _labels_matching(needle, registry)
            if matches:
                conditions.append(column.in_(matches))

        statement = statement.where(or_(*conditions))

    # Внутри группы — ИЛИ, между группами — И (раздел 10 ТЗ)
    if grades:
        statement = statement.where(Material.grade.in_(grades))
    if types:
        statement = statement.where(Material.type.in_(types))
    if subjects:
        statement = statement.where(Material.subject.in_(subjects))

    return list(db.scalars(statement).unique().all())


def list_popular(db: Session, limit: int) -> list[Material]:
    """Самые просматриваемые материалы (просмотры считаются по material_views).

    Порядок из `_base_statement` (свежие сначала) сбрасывается, иначе он
    остаётся первым в ORDER BY и сортировка по просмотрам не срабатывает.
    """
    statement = (
        _base_statement()
        .order_by(None)
        .order_by(Material.views.desc(), Material.id.desc())
        .limit(limit)
    )
    return list(db.scalars(statement).unique().all())


def list_by_author(db: Session, author_id: int) -> list[Material]:
    statement = _base_statement().where(Material.author_id == author_id)
    return list(db.scalars(statement).unique().all())


def get_material(db: Session, material_id: int) -> Material:
    material = db.scalar(
        select(Material)
        .join(Material.author)
        .options(contains_eager(Material.author), selectinload(Material.files))
        .where(Material.id == material_id)
    )
    if material is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Материал не найден или был удалён",
        )
    return material


def _identity_condition(user_id: int | None, session_id: str | None):
    """Кто именно просматривал: авторизованный пользователь или посетитель."""
    if user_id is not None:
        return MaterialView.user_id == user_id
    return MaterialView.session_id == session_id


def register_view(
    db: Session,
    material: Material,
    *,
    user_id: int | None,
    session_id: str | None,
) -> bool:
    """Регистрирует просмотр материала (разделы 9-10 второго плана).

    Повторное открытие того же материала тем же пользователем (или посетителем)
    в течение окна дедупликации не создаёт новую запись, поэтому обновление
    страницы не накручивает счётчик. Возвращает True, если просмотр записан.
    """
    if user_id is None and session_id is None:
        return False

    window_start = utcnow() - timedelta(minutes=VIEW_DEDUPLICATION_WINDOW_MINUTES)
    recent = db.scalar(
        select(MaterialView.id)
        .where(
            MaterialView.material_id == material.id,
            MaterialView.created_at >= window_start,
            _identity_condition(user_id, session_id),
        )
        .limit(1)
    )

    if recent is not None:
        return False

    db.add(MaterialView(material_id=material.id, user_id=user_id, session_id=session_id))
    db.commit()
    return True


def is_viewed(
    db: Session,
    material_id: int,
    *,
    user_id: int | None,
    session_id: str | None,
) -> bool:
    """Отмечал ли текущий пользователь этот материал просмотренным (раздел 11)."""
    if user_id is None and session_id is None:
        return False

    found = db.scalar(
        select(MaterialView.id)
        .where(
            MaterialView.material_id == material_id,
            _identity_condition(user_id, session_id),
        )
        .limit(1)
    )
    return found is not None


def count_views(db: Session, material_id: int) -> int:
    return db.scalar(
        select(func.count(MaterialView.id)).where(MaterialView.material_id == material_id)
    ) or 0


def get_stats(
    db: Session,
    material: Material,
    *,
    user_id: int | None,
    session_id: str | None,
) -> MaterialStatsOut:
    """Статистика материала из событий, а не из статического поля (разделы 13, 26)."""
    return MaterialStatsOut(
        views=count_views(db, material.id),
        downloads=material_file_service.count_downloads(db, material.id),
        is_viewed=is_viewed(db, material.id, user_id=user_id, session_id=session_id),
    )


def list_viewed(db: Session, user_id: int, limit: int = 100) -> list[MaterialViewedOut]:
    """Материалы, которые пользователь открывал: свежие просмотры — первыми (раздел 35)."""
    latest_views = (
        select(
            MaterialView.material_id.label("material_id"),
            func.max(MaterialView.created_at).label("viewed_at"),
        )
        .where(MaterialView.user_id == user_id)
        .group_by(MaterialView.material_id)
        .subquery()
    )

    statement = (
        select(Material, latest_views.c.viewed_at)
        .join(latest_views, latest_views.c.material_id == Material.id)
        .join(Material.author)
        .options(contains_eager(Material.author))
        .order_by(latest_views.c.viewed_at.desc())
        .limit(limit)
    )

    items: list[MaterialViewedOut] = []
    for material, viewed_at in db.execute(statement).unique().all():
        # Дата последнего просмотра берётся из агрегата по material_views
        # и передаётся в схему как обычный атрибут объекта.
        material.viewed_at = viewed_at
        items.append(MaterialViewedOut.model_validate(material))

    return items


def count_user_views(db: Session, user_id: int) -> int:
    """Сколько материалов пользователь уже просмотрел (раздел 34)."""
    return db.scalar(
        select(func.count(func.distinct(MaterialView.material_id))).where(
            MaterialView.user_id == user_id
        )
    ) or 0


def create_material(db: Session, author: User, payload: MaterialCreate) -> Material:
    material = Material(
        title=payload.title,
        description=payload.description,
        type=payload.type,
        subject=payload.subject,
        grade=payload.grade,
        author_id=author.id,
        author=author,
    )
    db.add(material)
    db.commit()
    db.refresh(material)
    return material


def _ensure_owner(material: Material, user: User) -> None:
    if material.author_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Изменять материал может только его автор",
        )


def update_material(
    db: Session,
    material: Material,
    user: User,
    payload: MaterialUpdate,
) -> Material:
    _ensure_owner(material, user)

    changes = payload.model_dump(exclude_none=True)
    for field, value in changes.items():
        setattr(material, field, value)

    db.commit()
    db.refresh(material)
    return material


def delete_material(db: Session, material: Material, user: User) -> None:
    _ensure_owner(material, user)

    # Сначала удаляем физические файлы, затем записи: каскад уберёт material_files,
    # но файлы на диске нужно удалить явно, иначе останутся «сироты».
    for file_row in list(material.files):
        storage.delete_stored_file(file_row.file_path)

    db.delete(material)
    db.commit()
