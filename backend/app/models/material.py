"""Материал платформы (таблица `materials`, раздел 22 ТЗ)."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, Text, func, select
from sqlalchemy.orm import Mapped, column_property, mapped_column, relationship

from app.core.time import utcnow
from app.database.base import Base
from app.models.material_download import MaterialDownload
from app.models.material_file import MaterialFile
from app.models.material_view import MaterialView

if TYPE_CHECKING:
    from app.models.favorite import Favorite
    from app.models.user import User


class Material(Base):
    __tablename__ = "materials"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    # Внутренние slug-значения справочников: presentation, math, 5 и т.д.
    type: Mapped[str] = mapped_column(String(40), index=True)
    subject: Mapped[str] = mapped_column(String(40), index=True)
    grade: Mapped[str] = mapped_column(String(20), index=True)
    author_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    author: Mapped[User] = relationship(back_populates="materials")
    favorites: Mapped[list[Favorite]] = relationship(
        back_populates="material",
        cascade="all, delete-orphan",
    )
    files: Mapped[list[MaterialFile]] = relationship(
        back_populates="material",
        cascade="all, delete-orphan",
        order_by="MaterialFile.id",
    )
    # События просмотров: связь названа view_events, потому что имя `views`
    # занято вычисляемым счётчиком просмотров (разделы 10, 11 второго плана)
    view_events: Mapped[list[MaterialView]] = relationship(
        back_populates="material",
        cascade="all, delete-orphan",
    )
    downloads: Mapped[list[MaterialDownload]] = relationship(
        back_populates="material",
        cascade="all, delete-orphan",
    )

    # Вычисляемые счётчики: считаются на стороне БД вместе с выборкой материала,
    # поэтому список карточек не порождает дополнительных запросов (разделы 13, 26).
    # Просмотры больше не хранятся в статическом поле: это COUNT() по material_views.
    views: Mapped[int] = column_property(
        select(func.count(MaterialView.id))
        .where(MaterialView.material_id == id)
        .correlate_except(MaterialView)
        .scalar_subquery()
    )
    files_count: Mapped[int] = column_property(
        select(func.count(MaterialFile.id))
        .where(MaterialFile.material_id == id)
        .correlate_except(MaterialFile)
        .scalar_subquery()
    )
    downloads_count: Mapped[int] = column_property(
        select(func.count(MaterialDownload.id))
        .where(MaterialDownload.material_id == id)
        .correlate_except(MaterialDownload)
        .scalar_subquery()
    )
