import type {
  Author,
  GradeSlug,
  Material,
  MaterialDetail,
  MaterialDownloadRecord,
  MaterialFile,
  MaterialStats,
  MaterialTypeSlug,
  MaterialViewed,
  ProfileDraft,
  RegisterPayload,
  SubjectSlug,
  User,
} from '../../types'
import type {
  AuthorDto,
  MaterialDetailDto,
  MaterialDownloadDto,
  MaterialDto,
  MaterialFileDto,
  MaterialStatsDto,
  MaterialViewedDto,
  ProfileUpdateDto,
  RegisterDto,
  UserDto,
} from './dto'

/**
 * Перевод ответов API в доменные типы приложения.
 * Slug-значения справочников backend и frontend совпадают,
 * поэтому здесь достаточно приведения к соответствующему типу.
 */

export function toAuthor(dto: AuthorDto): Author {
  return {
    id: dto.id,
    firstName: dto.first_name,
    lastName: dto.last_name,
    job: dto.job,
    organization: dto.organization,
    avatar: dto.avatar,
  }
}

export function toUser(dto: UserDto): User {
  return {
    ...toAuthor(dto),
    email: dto.email,
    bio: dto.bio,
    city: dto.city,
    createdAt: dto.created_at,
  }
}

export function toMaterialFile(dto: MaterialFileDto): MaterialFile {
  return {
    id: dto.id,
    materialId: dto.material_id,
    originalName: dto.original_name,
    storedName: dto.stored_name,
    mimeType: dto.mime_type,
    extension: dto.extension,
    fileSize: dto.file_size,
    createdAt: dto.created_at,
  }
}

export function toMaterial(dto: MaterialDto): Material {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    type: dto.type as MaterialTypeSlug,
    subject: dto.subject as SubjectSlug,
    grade: dto.grade as GradeSlug,
    authorId: dto.author_id,
    author: toAuthor(dto.author),
    createdAt: dto.created_at,
    views: dto.views,
    filesCount: dto.files_count,
    downloadsCount: dto.downloads_count,
  }
}

export function toMaterialDetail(dto: MaterialDetailDto): MaterialDetail {
  return { ...toMaterial(dto), files: dto.files.map(toMaterialFile) }
}

export function toMaterialStats(dto: MaterialStatsDto): MaterialStats {
  return { views: dto.views, downloads: dto.downloads, isViewed: dto.is_viewed }
}

export function toViewedMaterial(dto: MaterialViewedDto): MaterialViewed {
  return { ...toMaterial(dto), viewedAt: dto.viewed_at }
}

export function toDownloadRecord(dto: MaterialDownloadDto): MaterialDownloadRecord {
  return {
    materialId: dto.material_id,
    materialTitle: dto.material_title,
    fileId: dto.file_id,
    fileName: dto.file_name,
    downloadedAt: dto.downloaded_at,
  }
}

export function toMaterials(dtos: MaterialDto[]): Material[] {
  return dtos.map(toMaterial)
}

/** Запросы: доменные типы приложения → форма API */

export function toRegisterDto(payload: RegisterPayload): RegisterDto {
  return {
    first_name: payload.firstName,
    last_name: payload.lastName,
    email: payload.email,
    password: payload.password,
  }
}

export function toProfileUpdateDto(draft: ProfileDraft): ProfileUpdateDto {
  return {
    first_name: draft.firstName,
    last_name: draft.lastName,
    bio: draft.bio,
    city: draft.city,
    job: draft.job,
    organization: draft.organization,
  }
}
