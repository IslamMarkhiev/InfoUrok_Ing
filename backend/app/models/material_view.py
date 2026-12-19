"""Просмотры материалов (таблица `material_views`, разделы 9-11 второго плана).

Каждая запись — один зарегистрированный просмотр. Повторные обновления страницы
в короткий интервал не создают новых записей (логика дедупликации в сервисе).

`user_id` равен NULL для анонимного пользователя — тогда используется `session_id`
(значение cookie `eduspace_visitor`).
"""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.time import utcnow
from app.database.base import Base

if TYPE_CHECKING:
    from app.models.material import Material
    from app.models.user import User


class MaterialView(Base):
    __tablename__ = "material_views"
    __table_args__ = (
        Index("ix_material_views_material_user", "material_id", "user_id"),
        Index("ix_material_views_material_session", "material_id", "session_id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    material_id: Mapped[int] = mapped_column(
        ForeignKey("materials.id", ondelete="CASCADE"),
        index=True,
    )
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    session_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        index=True,
    )

    material: Mapped[Material] = relationship(back_populates="view_events")
    user: Mapped[User | None] = relationship(back_populates="material_views")
