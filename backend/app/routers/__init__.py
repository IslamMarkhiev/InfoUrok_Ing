"""HTTP-роутеры приложения."""

from app.routers import auth, favorites, material_files, materials, profile

__all__ = ["auth", "favorites", "material_files", "materials", "profile"]
