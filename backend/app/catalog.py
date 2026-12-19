"""Справочники платформы: классы, типы материалов, предметы (разделы 7-9 ТЗ).

Slug-значения совпадают со схемами в `app/schemas/types.py` и со справочниками
frontend в `src/data/catalog.ts`. Проверка соответствия выполняется при импорте,
поэтому рассинхронизация справочников не останется незамеченной.
"""

from __future__ import annotations

from typing import Final, get_args

from app.schemas.types import GradeSlug, MaterialTypeSlug, SubjectSlug 

GRADE_LABELS: Final[dict[str, str]] = {
    "preschool": "Дошкольники",
    "1": "1 класс",
    "2": "2 класс",
    "3": "3 класс",
    "4": "4 класс",
    "5": "5 класс",
    "6": "6 класс",
    "7": "7 класс",
    "8": "8 класс",
    "9": "9 класс",
    "10": "10 класс",
    "11": "11 класс",
}

TYPE_LABELS: Final[dict[str, str]] = {
    "Lesson_plans":"Поурочные планы",
    "ktp": "Календарно-тематическое планирование (КТП)",
    "program": "Рабочие программы",
    "control": "Контрольные работы",
    "class_hours":"Классные часы",
    "Assessment tasks":"Проверочные работы",
    # --- Сокращённые типы материалов (закомментированы, не удалены) ---
    # "article": "Статьи",
    # "presentation": "Презентации",
    # "summary": "Конспекты",
    # "worksheet": "Рабочие листы",
    # "cards": "Карточки",
    # "test": "Тесты",
    # "video": "Видеоуроки",
    # "methodical": "Методические разработки",
    # "project": "Проекты",
    # "scenario": "Сценарии",
    # "table": "Таблицы",
    # "checklist": "Чек-листы",
    # "coloring": "Раскраски",
    # "tasks": "Задания",
    # "other": "Другие материалы",
    # Второй этап: расширенный каталог типов материалов (разделы 20-21 плана)
    # "advent-calendars": "Адвент-календари",
    # "questionnaires": "Анкеты и опросники",
    # "audio": "Аудио",
    # "audiobooks": "Аудиокниги",
    # "badges-tags": "Бейджи и бирки",
    # "exam-tickets": "Билеты для экзаменов",
    # "document-templates": "Бланки и образцы документов",
    # "sewing-patterns": "Выкройки",
    # "paper-cutouts": "Вытынанки",
    # "awards-certificates": "Грамоты, дипломы и благодарности",
    # "didactic-games": "Дидактические игры",
    # "dictations": "Диктанты",
    # "documentation": "Документация",
    # "bookmarks-covers": "Закладки и обложки",
    # "instructions": "Инструкции",
    # "interactive-games": "Интерактивные игры и викторины",
    # "card-index": "Картотека",
    # "quests": "Квесты",
    # "case-studies": "Кейсы-задачи и задания",
    # "comics": "Комиксы",
    # "lab-works": "Лабораторные и практические работы",
    # "lapbooks": "Лэпбуки и флэпбуки",
    # "masks": "Маски",
    # "reflection": "Материалы для рефлексии",
    # "3d-models": "Модели для 3D-творчества",
    # "stickers-labels": "Наклейки, этикетки и упаковки",
    # "announcements": "Объявления и приглашения",
    # "olympiad-tasks": "Олимпиадные задания",
    # "organizers-planners": "Органайзеры, планеры и расписания",
    # "postcards": "Открытки",
    # "classroom-decor": "Оформление кабинета",
    # "memo-booklets": "Памятки и буклеты",
    # "folder-stands": "Папки-передвижки",
    # "self-development": "Планы и трекеры по саморазвитию",
    # "gift-certificates": "Подарочные сертификаты и купоны",
    # "podcasts": "Подкасты",
    # "copybooks": "Прописи",
    # "guides-routes": "Путеводители и маршруты",
    # "workbooks": "Рабочие тетради",
    # "recipes": "Рецепты",
    # "height-charts": "Ростомеры и ростовые фигуры",
    # "self-study": "Самоучители",
    # "collections": "Сборники и комплекты материалов",
    # "reference-books": "Справочники и словари",
    # "online-services": "Ссылки на электронные сервисы",
    # "craft-schemes": "Схемы для творчества",
    # "mind-maps": "Схемы и интеллект-карты",
    # "crafts": "Творчество, поделки и аппликации",
    # "vpr-variants": "Типовые варианты ВПР",
    # "ege-variants": "Типовые варианты ЕГЭ",
    # "oge-variants": "Типовые варианты ОГЭ",
    # "ct-variants": "Типовые варианты ЦТ",
    # "ce-variants": "Типовые варианты ЦЭ",
    # "ceremonial-speeches": "Торжественные речи",
    # "fiction-texts": "Художественные тексты",
    # "reading-diary": "Читательский дневник",
    # "drawings": "Чертежи",
    # "templates": "Шаблоны",
}

SUBJECT_LABELS: Final[dict[str, str]] = {
    "math": "Математика",
    "russian": "Русский язык",
    "literature": "Литература",
    "english": "Английский язык",
    "history": "История",
    # Обществознание изучается с 6 класса — сокращено
    # "social": "Обществознание",
    # Физика и химия начинаются позже 5 класса — сокращены
    # "physics": "Физика",
    # "chemistry": "Химия",
    "biology": "Биология",
    # "informatics": "Информатика",
    "geography": "География",
    "pe": "Физическая культура",
    "music": "Музыка",
    "art": "ИЗО",
    "technology": "Технология",
    "primary": "Начальные классы",
    # Дошкольное образование сокращено
    # "preschool-education": "Дошкольное образование",
    # Второй этап: новый предмет
    "ingush_literature": "Ингушская литература",
    "ingush": "Ингушский язык",
}

GRADE_VALUES: Final[frozenset[str]] = frozenset(GRADE_LABELS)
TYPE_VALUES: Final[frozenset[str]] = frozenset(TYPE_LABELS)
SUBJECT_VALUES: Final[frozenset[str]] = frozenset(SUBJECT_LABELS)


def grade_label(value: str) -> str:
    return GRADE_LABELS.get(value, value)


def type_label(value: str) -> str:
    return TYPE_LABELS.get(value, value)


def subject_label(value: str) -> str:
    return SUBJECT_LABELS.get(value, value)


def _check_coverage(registry: dict[str, str], expected: tuple[str, ...], name: str) -> None:
    missing = sorted(set(expected) - set(registry))
    if missing:
        raise RuntimeError(f"Справочник «{name}» не покрывает значения: {missing}")


_check_coverage(GRADE_LABELS, get_args(GradeSlug), "классы")
_check_coverage(TYPE_LABELS, get_args(MaterialTypeSlug), "типы материалов")
_check_coverage(SUBJECT_LABELS, get_args(SubjectSlug), "предметы")
