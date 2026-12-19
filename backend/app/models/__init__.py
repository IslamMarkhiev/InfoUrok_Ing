"""Модели базы данных (раздел 22 первого плана и раздел 27 второго).

users, materials, favorites, material_files, material_views, material_downloads.
"""

from app.models.favorite import Favorite
from app.models.material import Material
from app.models.material_download import MaterialDownload
from app.models.material_file import MaterialFile
from app.models.material_view import MaterialView
from app.models.user import User

__all__ = [
    "Favorite",
    "Material",
    "MaterialDownload",
    "MaterialFile",
    "MaterialView",
    "User",
]
