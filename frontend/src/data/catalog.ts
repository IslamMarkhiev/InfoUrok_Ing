import {
  // AudioLines,
  // BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileText,
  // GraduationCap,
  // Layers,
  // Library,
  // ListChecks,
  NotebookPen,
  // Palette,
  // Presentation,
  // Puzzle,
  // ScrollText,
  // Shapes,
  // SquarePen,
  // Table,
  // Video,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { GradeSlug, MaterialTypeSlug, SubjectSlug } from '../types'

/**
 * Справочники платформы (разделы 7-9 ТЗ).
 * Списки расширяются добавлением одной строки, логика компонентов не меняется.
 */

/** Мягкие оттенки для категорий — карточки различимы, но не пёстрые */
export type SoftTone =
  | 'brand'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'teal'
  | 'slate'

export interface CatalogOption<T extends string> {
  value: T
  label: string
}

export interface SubjectOption extends CatalogOption<SubjectSlug> {
  /** Форма для фразы «Презентация по математике» (раздел 11 ТЗ) */
  prepositional: string
}

export interface MaterialTypeOption extends CatalogOption<MaterialTypeSlug> {
  icon: LucideIcon
  tone: SoftTone
}

/** Классы (раздел 7 ТЗ) */
export const GRADES: CatalogOption<GradeSlug>[] = [
  { value: 'preschool', label: 'Дошкольники' },
  { value: '1', label: '1 класс' },
  { value: '2', label: '2 класс' },
  { value: '3', label: '3 класс' },
  { value: '4', label: '4 класс' },
  { value: '5', label: '5 класс' },
  { value: '6', label: '6 класс' },
  { value: '7', label: '7 класс' },
  { value: '8', label: '8 класс' },
  { value: '9', label: '9 класс' },
  { value: '10', label: '10 класс' },
  { value: '11', label: '11 класс' },
  // { value: '6', label: '6 класс' },
  // { value: '7', label: '7 класс' },
  // { value: '8', label: '8 класс' },
  // { value: '9', label: '9 класс' },
  // { value: '10', label: '10 класс' },
  // { value: '11', label: '11 класс' },
]

/** Типы материалов (раздел 8 ТЗ) */
export const MATERIAL_TYPES: MaterialTypeOption[] = [
  { value: 'Lesson_plans', label: 'Поурочные планы', icon: NotebookPen, tone: 'brand' },
  { value: 'ktp', label: 'Календарно-тематическое планирование (КТП)', icon: CalendarDays, tone: 'sky' },
  { value: 'program', label: 'Рабочие программы', icon: FileText, tone: 'emerald' },
  { value: 'control', label: 'Контрольные работы', icon: ClipboardList, tone: 'rose' },
  { value: 'class_hours', label: 'Классные часы', icon: CalendarDays, tone: 'amber' },
  { value: 'Assessment tasks', label: 'Проверочные работы', icon: ClipboardCheck, tone: 'teal' },
  // --- Сокращённые типы материалов (закомментированы, не удалены) ---
  // { value: 'article', label: 'Статьи', icon: FileText, tone: 'slate' },
  // { value: 'presentation', label: 'Презентации', icon: Presentation, tone: 'brand' },
  // { value: 'summary', label: 'Конспекты', icon: NotebookPen, tone: 'emerald' },
  // { value: 'worksheet', label: 'Рабочие листы', icon: ScrollText, tone: 'sky' },
  // { value: 'cards', label: 'Карточки', icon: Layers, tone: 'violet' },
  // { value: 'test', label: 'Тесты', icon: ClipboardCheck, tone: 'teal' },
  // { value: 'program', label: 'Рабочие программы', icon: BookOpen, tone: 'brand' },
  // { value: 'video', label: 'Видеоуроки', icon: Video, tone: 'rose' },
  // { value: 'methodical', label: 'Методические разработки', icon: GraduationCap, tone: 'emerald' },
  // { value: 'project', label: 'Проекты', icon: Shapes, tone: 'amber' },
  // { value: 'scenario', label: 'Сценарии', icon: Puzzle, tone: 'amber' },
  // { value: 'table', label: 'Таблицы', icon: Table, tone: 'slate' },
  // { value: 'checklist', label: 'Чек-листы', icon: ListChecks, tone: 'teal' },
  // { value: 'coloring', label: 'Раскраски', icon: Palette, tone: 'amber' },
  // { value: 'tasks', label: 'Задания', icon: SquarePen, tone: 'sky' },
  // { value: 'other', label: 'Другие материалы', icon: Library, tone: 'slate' },
  // Второй этап: расширенный каталог типов материалов (разделы 20-21 плана)
  // { value: 'advent-calendars', label: 'Адвент-календари', icon: CalendarDays, tone: 'amber' },
  // { value: 'questionnaires', label: 'Анкеты и опросники', icon: ClipboardCheck, tone: 'teal' },
  // { value: 'audio', label: 'Аудио', icon: AudioLines, tone: 'teal' },
  // { value: 'audiobooks', label: 'Аудиокниги', icon: AudioLines, tone: 'violet' },
  // { value: 'badges-tags', label: 'Бейджи и бирки', icon: Layers, tone: 'violet' },
  // { value: 'exam-tickets', label: 'Билеты для экзаменов', icon: ClipboardList, tone: 'rose' },
  // {
  //   value: 'document-templates',
  //   label: 'Бланки и образцы документов',
  //   icon: FileText,
  //   tone: 'slate',
  // },
  // { value: 'sewing-patterns', label: 'Выкройки', icon: Palette, tone: 'amber' },
  // { value: 'paper-cutouts', label: 'Вытынанки', icon: Palette, tone: 'rose' },
  // {
  //   value: 'awards-certificates',
  //   label: 'Грамоты, дипломы и благодарности',
  //   icon: GraduationCap,
  //   tone: 'amber',
  // },
  // { value: 'didactic-games', label: 'Дидактические игры', icon: Puzzle, tone: 'sky' },
  // { value: 'dictations', label: 'Диктанты', icon: SquarePen, tone: 'sky' },
  // { value: 'documentation', label: 'Документация', icon: Library, tone: 'slate' },
  // { value: 'bookmarks-covers', label: 'Закладки и обложки', icon: BookOpen, tone: 'brand' },
  // { value: 'instructions', label: 'Инструкции', icon: ListChecks, tone: 'teal' },
  // {
  //   value: 'interactive-games',
  //   label: 'Интерактивные игры и викторины',
  //   icon: Puzzle,
  //   tone: 'violet',
  // },
  // { value: 'card-index', label: 'Картотека', icon: Library, tone: 'violet' },
  // { value: 'quests', label: 'Квесты', icon: Puzzle, tone: 'emerald' },
  // { value: 'case-studies', label: 'Кейсы-задачи и задания', icon: SquarePen, tone: 'violet' },
  // { value: 'comics', label: 'Комиксы', icon: Palette, tone: 'sky' },
  // {
  //   value: 'lab-works',
  //   label: 'Лабораторные и практические работы',
  //   icon: NotebookPen,
  //   tone: 'emerald',
  // },
  // { value: 'lapbooks', label: 'Лэпбуки и флэпбуки', icon: Layers, tone: 'emerald' },
  // { value: 'masks', label: 'Маски', icon: Shapes, tone: 'rose' },
  // { value: 'reflection', label: 'Материалы для рефлексии', icon: NotebookPen, tone: 'violet' },
  // { value: '3d-models', label: 'Модели для 3D-творчества', icon: Shapes, tone: 'sky' },
  // { value: 'stickers-labels', label: 'Наклейки, этикетки и упаковки', icon: Layers, tone: 'amber' },
  // { value: 'announcements', label: 'Объявления и приглашения', icon: ClipboardList, tone: 'brand' },
  // { value: 'olympiad-tasks', label: 'Олимпиадные задания', icon: GraduationCap, tone: 'sky' },
  // {
  //   value: 'organizers-planners',
  //   label: 'Органайзеры, планеры и расписания',
  //   icon: CalendarDays,
  //   tone: 'sky',
  // },
  // { value: 'postcards', label: 'Открытки', icon: Shapes, tone: 'rose' },
  // { value: 'classroom-decor', label: 'Оформление кабинета', icon: Palette, tone: 'brand' },
  // { value: 'memo-booklets', label: 'Памятки и буклеты', icon: FileText, tone: 'emerald' },
  // { value: 'folder-stands', label: 'Папки-передвижки', icon: Library, tone: 'emerald' },
  // {
  //   value: 'self-development',
  //   label: 'Планы и трекеры по саморазвитию',
  //   icon: ListChecks,
  //   tone: 'amber',
  // },
  // {
  //   value: 'gift-certificates',
  //   label: 'Подарочные сертификаты и купоны',
  //   icon: GraduationCap,
  //   tone: 'rose',
  // },
  // { value: 'podcasts', label: 'Подкасты', icon: AudioLines, tone: 'amber' },
  // { value: 'copybooks', label: 'Прописи', icon: SquarePen, tone: 'brand' },
  // { value: 'guides-routes', label: 'Путеводители и маршруты', icon: CalendarDays, tone: 'emerald' },
  // { value: 'workbooks', label: 'Рабочие тетради', icon: BookOpen, tone: 'sky' },
  // { value: 'recipes', label: 'Рецепты', icon: Palette, tone: 'emerald' },
  // { value: 'height-charts', label: 'Ростомеры и ростовые фигуры', icon: Shapes, tone: 'amber' },
  // { value: 'self-study', label: 'Самоучители', icon: BookOpen, tone: 'amber' },
  // { value: 'collections', label: 'Сборники и комплекты материалов', icon: Library, tone: 'brand' },
  // { value: 'reference-books', label: 'Справочники и словари', icon: BookOpen, tone: 'violet' },
  // { value: 'online-services', label: 'Ссылки на электронные сервисы', icon: Library, tone: 'sky' },
  // { value: 'craft-schemes', label: 'Схемы для творчества', icon: Shapes, tone: 'brand' },
  // { value: 'mind-maps', label: 'Схемы и интеллект-карты', icon: Layers, tone: 'brand' },
  // { value: 'crafts', label: 'Творчество, поделки и аппликации', icon: Palette, tone: 'violet' },
  // { value: 'vpr-variants', label: 'Типовые варианты ВПР', icon: ClipboardCheck, tone: 'amber' },
  // { value: 'ege-variants', label: 'Типовые варианты ЕГЭ', icon: ClipboardCheck, tone: 'rose' },
  // { value: 'oge-variants', label: 'Типовые варианты ОГЭ', icon: ClipboardCheck, tone: 'brand' },
  // { value: 'ct-variants', label: 'Типовые варианты ЦТ', icon: ClipboardCheck, tone: 'violet' },
  // { value: 'ce-variants', label: 'Типовые варианты ЦЭ', icon: ClipboardCheck, tone: 'slate' },
  // { value: 'ceremonial-speeches', label: 'Торжественные речи', icon: FileText, tone: 'amber' },
  // { value: 'fiction-texts', label: 'Художественные тексты', icon: ScrollText, tone: 'violet' },
  // { value: 'reading-diary', label: 'Читательский дневник', icon: NotebookPen, tone: 'amber' },
  // { value: 'drawings', label: 'Чертежи', icon: SquarePen, tone: 'slate' },
  // { value: 'templates', label: 'Шаблоны', icon: FileText, tone: 'brand' },
]

/** Предметы (раздел 9 ТЗ) */
export const SUBJECTS: SubjectOption[] = [
  { value: 'math', label: 'Математика', prepositional: 'по математике' },
  { value: 'russian', label: 'Русский язык', prepositional: 'по русскому языку' },
  { value: 'literature', label: 'Литература', prepositional: 'по литературе' },
  { value: 'english', label: 'Английский язык', prepositional: 'по английскому языку' },
  { value: 'history', label: 'История', prepositional: 'по истории' },
  // Обществознание изучается с 6 класса — сокращено
  // { value: 'social', label: 'Обществознание', prepositional: 'по обществознанию' },
  // Физика и химия начинаются позже 5 класса — сокращены
  // { value: 'physics', label: 'Физика', prepositional: 'по физике' },
  // { value: 'chemistry', label: 'Химия', prepositional: 'по химии' },
  { value: 'biology', label: 'Биология', prepositional: 'по биологии' },
  // { value: 'informatics', label: 'Информатика', prepositional: 'по информатике' },
  { value: 'geography', label: 'География', prepositional: 'по географии' },
  { value: 'pe', label: 'Физическая культура', prepositional: 'по физической культуре' },
  { value: 'music', label: 'Музыка', prepositional: 'по музыке' },
  { value: 'art', label: 'ИЗО', prepositional: 'по ИЗО' },
  { value: 'technology', label: 'Технология', prepositional: 'по технологии' },
  { value: 'primary', label: 'Начальные классы', prepositional: 'для начальных классов' },
  // Дошкольное образование сокращено
  // {
  //   value: 'preschool-education',
  //   label: 'Дошкольное образование',
  //   prepositional: 'для дошкольного образования',
  // },
  // Второй этап: новый предмет
  { value: 'ingush_literature', label: 'Ингушская литература', prepositional: 'по ингушской литературе' },
  { value: 'ingush', label: 'Ингушский язык', prepositional: 'по ингушскому языку' },
]

const gradeByValue = new Map(GRADES.map((option) => [option.value, option]))
const subjectByValue = new Map(SUBJECTS.map((option) => [option.value, option]))
const typeByValue = new Map(MATERIAL_TYPES.map((option) => [option.value, option]))

/** Единственное число — для заголовков вида «Презентация по математике» (раздел 12 ТЗ) */
const TYPE_SINGULAR: Record<MaterialTypeSlug, string> = {
  'Lesson_plans': 'Поурочный план',
  ktp: 'КТП',
  program: 'Рабочая программа',
  control: 'Контрольная работа',
  class_hours: 'Классный час',
  'Assessment tasks': 'Проверочная работа',
  // --- Сокращённые единичные подписи (закомментированы, не удалены) ---
  // article: 'Статья',
  // presentation: 'Презентация',
  // summary: 'Конспект',
  // worksheet: 'Рабочий лист',
  // cards: 'Карточки',
  // test: 'Тест',
  // program: 'Рабочая программа',
  // video: 'Видеоурок',
  // methodical: 'Методическая разработка',
  // project: 'Проект',
  // scenario: 'Сценарий',
  // table: 'Таблица',
  // checklist: 'Чек-лист',
  // coloring: 'Раскраска',
  // tasks: 'Задания',
  // other: 'Материал',
  // Второй этап: единичные подписи для расширенного каталога
  // 'advent-calendars': 'Адвент-календарь',
  // questionnaires: 'Анкета или опросник',
  // audio: 'Аудио',
  // audiobooks: 'Аудиокнига',
  // 'badges-tags': 'Бейдж или бирка',
  // 'exam-tickets': 'Билет для экзамена',
  // 'document-templates': 'Бланк или образец документа',
  // 'sewing-patterns': 'Выкройка',
  // 'paper-cutouts': 'Вытынанка',
  // 'awards-certificates': 'Грамота, диплом или благодарность',
  // 'didactic-games': 'Дидактическая игра',
  // dictations: 'Диктант',
  // documentation: 'Документация',
  // 'bookmarks-covers': 'Закладка или обложка',
  // instructions: 'Инструкция',
  // 'interactive-games': 'Интерактивная игра или викторина',
  // 'card-index': 'Картотека',
  // quests: 'Квест',
  // 'case-studies': 'Кейс-задача или задание',
  // comics: 'Комикс',
  // 'lab-works': 'Лабораторная или практическая работа',
  // lapbooks: 'Лэпбук или флэпбук',
  // masks: 'Маска',
  // reflection: 'Материал для рефлексии',
  // '3d-models': 'Модель для 3D-творчества',
  // 'stickers-labels': 'Наклейка, этикетка или упаковка',
  // announcements: 'Объявление или приглашение',
  // 'olympiad-tasks': 'Олимпиадное задание',
  // 'organizers-planners': 'Органайзер, планер или расписание',
  // postcards: 'Открытка',
  // 'classroom-decor': 'Оформление кабинета',
  // 'memo-booklets': 'Памятка или буклет',
  // 'folder-stands': 'Папка-передвижка',
  // 'self-development': 'План или трекер по саморазвитию',
  // 'gift-certificates': 'Подарочный сертификат или купон',
  // podcasts: 'Подкаст',
  // copybooks: 'Прописи',
  // 'guides-routes': 'Путеводитель или маршрут',
  // workbooks: 'Рабочая тетрадь',
  // recipes: 'Рецепт',
  // 'height-charts': 'Ростомер или ростовая фигура',
  // 'self-study': 'Самоучитель',
  // collections: 'Сборник или комплект материалов',
  // 'reference-books': 'Справочник или словарь',
  // 'online-services': 'Ссылка на электронный сервис',
  // 'craft-schemes': 'Схема для творчества',
  // 'mind-maps': 'Схема или интеллект-карта',
  // crafts: 'Творчество, поделки или аппликации',
  // 'vpr-variants': 'Типовой вариант ВПР',
  // 'ege-variants': 'Типовой вариант ЕГЭ',
  // 'oge-variants': 'Типовой вариант ОГЭ',
  // 'ct-variants': 'Типовой вариант ЦТ',
  // 'ce-variants': 'Типовой вариант ЦЭ',
  // 'ceremonial-speeches': 'Торжественная речь',
  // 'fiction-texts': 'Художественный текст',
  // 'reading-diary': 'Читательский дневник',
  // drawings: 'Чертёж',
  // templates: 'Шаблон',
}

export function gradeLabel(value: GradeSlug): string {
  return gradeByValue.get(value)?.label ?? value
}

export function subjectLabel(value: SubjectSlug): string {
  return subjectByValue.get(value)?.label ?? value
}

export function materialTypeLabel(value: MaterialTypeSlug): string {
  return typeByValue.get(value)?.label ?? value
}

export function materialTypeIcon(value: MaterialTypeSlug): LucideIcon {
  return typeByValue.get(value)?.icon ?? FileText
}

export function materialTypeTone(value: MaterialTypeSlug): SoftTone {
  return typeByValue.get(value)?.tone ?? 'slate'
}

function subjectPrepositional(value: SubjectSlug): string {
  return subjectByValue.get(value)?.prepositional ?? 'по предмету'
}

/** «Презентации по математике» — подпись на карточке (раздел 11 ТЗ) */
export function materialTypeSummary(type: MaterialTypeSlug, subject: SubjectSlug): string {
  return `${materialTypeLabel(type)} ${subjectPrepositional(subject)}`
}

/** «Презентация по математике» — заголовок страницы материала (раздел 12 ТЗ) */
export function materialHeading(type: MaterialTypeSlug, subject: SubjectSlug): string {
  return `${TYPE_SINGULAR[type] ?? 'Материал'} ${subjectPrepositional(subject)}`
}

export function isGradeSlug(value: string): value is GradeSlug {
  return gradeByValue.has(value as GradeSlug)
}

export function isMaterialTypeSlug(value: string): value is MaterialTypeSlug {
  return typeByValue.has(value as MaterialTypeSlug)
}

export function isSubjectSlug(value: string): value is SubjectSlug {
  return subjectByValue.has(value as SubjectSlug)
}
