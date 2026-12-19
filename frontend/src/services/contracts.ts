import type {
  LoginPayload,
  Material,
  MaterialDetail,
  MaterialDownloadRecord,
  MaterialDraft,
  MaterialFile,
  MaterialFilters,
  MaterialStats,
  MaterialUpdateDraft,
  MaterialViewed,
  ProfileDraft,
  RegisterPayload,
  User,
} from '../types'

/**
 * Контракты слоя данных. UI работает только с этими интерфейсами,
 * поэтому замена реализации не требует правок компонентов.
 */

export interface AuthService {
  /** Текущий пользователь по сохранённой сессии или null */
  me(): Promise<User | null>
  login(payload: LoginPayload): Promise<User>
  register(payload: RegisterPayload): Promise<User>
  logout(): Promise<void>
}

/** Прогресс загрузки файлов (раздел 43, подэтап 2.9) */
export interface UploadCallbacks {
  onProgress?: (percent: number) => void
}

export interface MaterialService {
  list(filters: MaterialFilters): Promise<Material[]>
  /** Популярные материалы для главной страницы (сортировка по просмотрам) */
  listPopular(limit: number): Promise<Material[]>
  /** Материал вместе со списком файлов (раздел 25 второго плана) */
  getById(id: number): Promise<MaterialDetail>
  /** Материалы текущего пользователя: GET /api/profile/materials */
  listMine(): Promise<Material[]>
  create(draft: MaterialDraft): Promise<Material>
  /** Изменение материала автором (раздел 23) */
  update(id: number, draft: MaterialUpdateDraft): Promise<MaterialDetail>
  /** Удаление материала автором (раздел 23) */
  remove(id: number): Promise<void>
  /** Регистрация просмотра при открытии материала (разделы 9, 14 второго плана) */
  registerView(id: number): Promise<MaterialStats>
  /** Просмотры, скачивания и факт просмотра (разделы 13, 14 второго плана) */
  stats(id: number): Promise<MaterialStats>
}

export interface ViewedService {
  /** id материалов, которые пользователь открывал (для индикатора «Просмотрено») */
  ids(): Promise<number[]>
  /** Просмотренные материалы: свежие — первыми (раздел 35) */
  list(): Promise<MaterialViewed[]>
}

export interface FileService {
  /** Загрузка одного или нескольких файлов материала (разделы 6, 24) */
  upload(
    materialId: number,
    files: File[],
    callbacks?: UploadCallbacks,
  ): Promise<MaterialFile[]>
  /** Удаление файла автором материала (раздел 28) */
  remove(fileId: number): Promise<void>
}

export interface FavoriteService {
  /** id избранных материалов текущего пользователя */
  ids(): Promise<number[]>
  list(): Promise<Material[]>
  /** Устанавливает состояние избранного и возвращает его */
  setFavorite(materialId: number, isFavorite: boolean): Promise<boolean>
}

export interface ProfileStats {
  materials: number
  favorites: number
  /** Сколько материалов пользователь просмотрел (раздел 34) */
  viewed: number
  /** Сколько файлов пользователь скачал (раздел 34) */
  downloads: number
}

export interface ProfileService {
  get(): Promise<User>
  update(draft: ProfileDraft): Promise<User>
  stats(): Promise<ProfileStats>
  /** История скачиваний пользователя (раздел 36) */
  downloads(): Promise<MaterialDownloadRecord[]>
}
