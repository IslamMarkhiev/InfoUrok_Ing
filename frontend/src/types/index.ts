/**
 * Доменные типы платформы.
 *
 * Справочные значения (класс, тип материала, предмет) хранятся как внутренние
 * slug-значения, а человекочитаемые подписи берутся из `src/data/catalog.ts`.
 * Такой же набор slug используется в API на этапе 2 (см. `backend/app/catalog.py`).
 */

export type GradeSlug =
  | 'preschool'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'

export type MaterialTypeSlug =
  | 'Lesson_plans'
  | 'ktp'
  | 'program'
  | 'control'
  | 'class_hours'
  | 'Assessment tasks'
  // --- Сокращённые типы материалов (закомментированы, не удалены) ---
  // | 'article'
  // | 'presentation'
  // | 'summary'
  // | 'worksheet'
  // | 'cards'
  // | 'test'
  // | 'video'
  // | 'methodical'
  // | 'project'
  // | 'scenario'
  // | 'table'
  // | 'checklist'
  // | 'coloring'
  // | 'tasks'
  // | 'other'
  // Второй этап: расширенный каталог типов материалов (разделы 20-21 плана)
  // | 'advent-calendars'
  // | 'questionnaires'
  // | 'audio'
  // | 'audiobooks'
  // | 'badges-tags'
  // | 'exam-tickets'
  // | 'document-templates'
  // | 'sewing-patterns'
  // | 'paper-cutouts'
  // | 'awards-certificates'
  // | 'didactic-games'
  // | 'dictations'
  // | 'documentation'
  // | 'bookmarks-covers'
  // | 'instructions'
  // | 'interactive-games'
  // | 'card-index'
  // | 'quests'
  // | 'case-studies'
  // | 'comics'
  // | 'lab-works'
  // | 'lapbooks'
  // | 'masks'
  // | 'reflection'
  // | '3d-models'
  // | 'stickers-labels'
  // | 'announcements'
  // | 'olympiad-tasks'
  // | 'organizers-planners'
  // | 'postcards'
  // | 'classroom-decor'
  // | 'memo-booklets'
  // | 'folder-stands'
  // | 'self-development'
  // | 'gift-certificates'
  // | 'podcasts'
  // | 'copybooks'
  // | 'guides-routes'
  // | 'workbooks'
  // | 'recipes'
  // | 'height-charts'
  // | 'self-study'
  // | 'collections'
  // | 'reference-books'
  // | 'online-services'
  // | 'craft-schemes'
  // | 'mind-maps'
  // | 'crafts'
  // | 'vpr-variants'
  // | 'ege-variants'
  // | 'oge-variants'
  // | 'ct-variants'
  // | 'ce-variants'
  // | 'ceremonial-speeches'
  // | 'fiction-texts'
  // | 'reading-diary'
  // | 'drawings'
  // | 'templates'

export type SubjectSlug =
  | 'math'
  | 'russian'
  | 'literature'
  | 'english'
  | 'history'
  // Обществознание изучается с 6 класса — сокращено
  // | 'social'
  // Физика и химия начинаются позже 5 класса — сокращены
  // | 'physics'
  // | 'chemistry'
  | 'biology'
  // | 'informatics'
  | 'geography'
  | 'pe'
  | 'music'
  | 'art'
  | 'technology'
  | 'primary'
  // Дошкольное образование сокращено
  // | 'preschool-education'
  // Второй этап: новый предмет «Ингушский язык»
  | 'ingush'
  | 'ingush_literature'

/** Автор материала — встроенная в материал краткая карточка пользователя */
export interface Author {
  id: number
  firstName: string
  lastName: string
  job: string
  organization: string
  avatar: string | null
}

/** Файл материала (разделы 5, 25 второго плана) */
export interface MaterialFile {
  id: number
  materialId: number
  /** Имя, которое выбрал пользователь */
  originalName: string
  /** Внутреннее имя на диске */
  storedName: string
  mimeType: string
  extension: string
  fileSize: number
  createdAt: string
}

export interface Material {
  id: number
  title: string
  description: string
  type: MaterialTypeSlug
  subject: SubjectSlug
  grade: GradeSlug
  authorId: number
  author: Author
  /** ISO-строка, UTC */
  createdAt: string
  /**
   * Просмотры и скачивания считаются backend по событиям
   * (material_views и material_downloads), а не хранятся в материале
   */
  views: number
  filesCount: number
  downloadsCount: number
}

/** Материал со списком файлов — страница материала (раздел 25) */
export interface MaterialDetail extends Material {
  files: MaterialFile[]
}

/** Статистика материала из событий (разделы 13, 14, 29) */
export interface MaterialStats {
  views: number
  downloads: number
  isViewed: boolean
}

/** Материал в разделе «Просмотренные» (раздел 35) */
export interface MaterialViewed extends Material {
  viewedAt: string
}

/** Запись истории скачиваний (раздел 36) */
export interface MaterialDownloadRecord {
  materialId: number
  materialTitle: string
  fileId: number
  fileName: string
  downloadedAt: string
}

/** Данные формы создания материала (раздел 20 первого плана) */
export interface MaterialDraft {
  title: string
  description: string
  type: MaterialTypeSlug
  subject: SubjectSlug
  grade: GradeSlug
}

/** Поля, которые можно изменить при редактировании материала (раздел 23) */
export type MaterialUpdateDraft = Partial<MaterialDraft>

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  avatar: string | null
  bio: string
  city: string
  job: string
  organization: string
  /** ISO-строка, UTC */
  createdAt: string
}

export type ProfileDraft = Pick<
  User,
  'firstName' | 'lastName' | 'bio' | 'city' | 'job' | 'organization'
>

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}

export type AuthStatus = 'loading' | 'authenticated' | 'guest'

export interface AuthState {
  status: AuthStatus
  user: User | null
}

/** Состояние фильтров (разделы 6-10 ТЗ). Внутри группы — ИЛИ, между группами — И. */
export interface MaterialFilters {
  query: string
  grades: GradeSlug[]
  types: MaterialTypeSlug[]
  subjects: SubjectSlug[]
}

export const EMPTY_FILTERS: MaterialFilters = {
  query: '',
  grades: [],
  types: [],
  subjects: [],
}
