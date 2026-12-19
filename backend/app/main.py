r"""Точка входа FastAPI.

Запуск (из папки backend, зависимости — только из venv):
    .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
"""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401 — регистрация моделей перед create_all
from app.config import API_PREFIX, CORS_ORIGINS
from app.database import Base, engine
from app.database.init_db import ensure_upload_dirs
from app.routers import auth, favorites, material_files, materials, profile


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """При старте создаются таблицы (раздел 22) и папки файлового хранилища (раздел 4)."""
    Base.metadata.create_all(bind=engine)
    ensure_upload_dirs()
    yield


app = FastAPI(
    title="EduSpace API",
    description="API образовательной платформы EduSpace",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(materials.router, prefix=API_PREFIX)
app.include_router(material_files.router, prefix=API_PREFIX)
app.include_router(profile.router, prefix=API_PREFIX)
app.include_router(favorites.router, prefix=API_PREFIX)


@app.get(f"{API_PREFIX}/health", tags=["service"])
def health() -> dict[str, str]:
    """Служебная проверка работоспособности backend."""
    return {"status": "ok", "service": "eduspace-api"}
