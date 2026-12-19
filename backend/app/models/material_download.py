"""Скачивания файлов материалов (таблица `material_downloads`, разделы 12, 15).

Запись создаётся в момент фактической отдачи файла. `user_id` равен NULL
для анонимного пользователя — используется `session_id` посетителя.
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
    from app.models.material_file import MaterialFile
    from app.models.user import User


class MaterialDownload(Base):
    __tablename__ = "material_downloads"
    __table_args__ = (
        Index("ix_material_downloads_material_user", "material_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    material_id: Mapped[int] = mapped_column(
        ForeignKey("materials.id", ondelete="CASCADE"),
        index=True,
    )
    file_id: Mapped[int] = mapped_column(
        ForeignKey("material_files.id", ondelete="CASCADE"),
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

    material: Mapped[Material] = relationship(back_populates="downloads")
    file: Mapped[MaterialFile] = relationship(back_populates="downloads")
    user: Mapped[User | None] = relationship(back_populates="material_downloads")
