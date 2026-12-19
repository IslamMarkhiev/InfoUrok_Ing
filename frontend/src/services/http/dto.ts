/**
 * Формы ответов backend (snake_case, как принято в Python API).
 * Преобразование в доменные типы frontend выполняют функции из `mappers.ts`.
 */

export interface AuthorDto {
  id: number
  first_name: string
  last_name: string
  job: string
  organization: string
  avatar: string | null
}

export interface UserDto extends AuthorDto {
  email: string
  bio: string
  city: string
  created_at: string
}

export interface MaterialFileDto {
  id: number
  material_id: number
  original_name: string
  stored_name: string
  mime_type: string
  extension: string
  file_size: number
  created_at: string
}

export interface MaterialDto {
  id: number
  title: string
  description: string
  type: string
  subject: string
  grade: string
  author_id: number
  author: AuthorDto
  created_at: string
  views: number
  files_count: number
  downloads_count: number
}

export interface MaterialDetailDto extends MaterialDto {
  files: MaterialFileDto[]
}

export interface MaterialStatsDto {
  views: number
  downloads: number
  is_viewed: boolean
}

export interface MaterialViewedDto extends MaterialDto {
  viewed_at: string
}

export interface MaterialDownloadDto {
  material_id: number
  material_title: string
  file_id: number
  file_name: string
  downloaded_at: string
}

export interface ProfileStatsDto {
  materials: number
  favorites: number
  viewed: number
  downloads: number
}

export interface FavoriteToggleDto {
  material_id: number
  is_favorite: boolean
}

export interface RegisterDto {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface ProfileUpdateDto {
  first_name: string
  last_name: string
  bio: string
  city: string
  job: string
  organization: string
}
