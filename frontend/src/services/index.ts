import {
  httpAuthService,
  httpFavoriteService,
  httpFileService,
  httpMaterialService,
  httpProfileService,
  httpViewedService,
} from './http'

/**
 * Единая точка доступа к данным.
 *
 * Все обращения к данным идут в API FastAPI (разделы 16, 23, 24 ТЗ):
 * запросы уходят на `/api/...` через прокси Vite, авторизация — httpOnly cookie.
 */
export const authService = httpAuthService
export const materialService = httpMaterialService
export const favoriteService = httpFavoriteService
export const profileService = httpProfileService
export const fileService = httpFileService
export const viewedService = httpViewedService

export { apiUrl } from './http/client'

export type {
  AuthService,
  FavoriteService,
  FileService,
  MaterialService,
  ProfileService,
  ProfileStats,
  ViewedService,
} from './contracts'
export { ServiceError, getErrorMessage } from './errors'
