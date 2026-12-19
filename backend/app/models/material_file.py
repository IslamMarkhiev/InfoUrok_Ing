"""Файлы материалов (таблица `material_files`, разделы 4-5 второго плана).

Метаданные файла хранятся в SQLite, сам файл — в локальном хранилище
`backend/uploads/` (materials/ и videos/). Связь: materials 1 --- N material_files.
"""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.time import utcnow
from app.database.base import Base

if TYPE_CHECKING:
    from app.models.material import Material
    from app.models.material_download import MaterialDownload


class MaterialFile(Base):
    __tablename__ = "material_files"

    id: Mapped[int] = mapped_column(primary_key=True)
    material_id: Mapped[int] = mapped_column(
        ForeignKey("materials.id", ondelete="CASCADE"),
        index=True,
    )
    # Имя, которое выбрал пользователь (хранится только для отображения и скачивания)
    original_name: Mapped[str] = mapped_column(String(255))
    # Безопасное имя на диске: uuid4 + расширение
    stored_name: Mapped[str] = mapped_column(String(120), unique=True)
    # Путь относительно UPLOAD_DIR, например "materials/8f3c....pptx"
    file_path: Mapped[str] = mapped_column(String(300), unique=True)
    mime_type: Mapped[str] = mapped_column(String(120))
    extension: Mapped[str] = mapped_column(String(16), index=True)
    file_size: Mapped[int] = mapped_column(BigInteger, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    material: Mapped[Material] = relationship(back_populates="files")
    downloads: Mapped[list[MaterialDownload]] = relationship(
        back_populates="file",
        cascade="all, delete-orphan",
    )

    @property
    def is_video(self) -> bool:
        """Видео определяется по MIME-типу — от этого зависит плеер и лимит размера."""
        return self.mime_type.startswith("video/")

    @property
    def download_count(self) -> int:
        return len(self.downloads)
