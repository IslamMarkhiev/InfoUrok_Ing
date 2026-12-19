import type { FavoriteService } from '../contracts'
import { request } from './client'
import type { FavoriteToggleDto, MaterialDto } from './dto'
import { toMaterials } from './mappers'

const LOAD_ERROR = 'Не удалось загрузить избранное'

/** Избранное через API (раздел 19 ТЗ) */
export const httpFavoriteService: FavoriteService = {
  async ids() {
    const dtos = await request<MaterialDto[]>('/profile/favorites', {
      fallbackMessage: LOAD_ERROR,
    })
    return toMaterials(dtos).map((material) => material.id)
  },

  async list() {
    const dtos = await request<MaterialDto[]>('/profile/favorites', {
      fallbackMessage: LOAD_ERROR,
    })
    return toMaterials(dtos)
  },

  async setFavorite(materialId: number, isFavorite: boolean) {
    await request<FavoriteToggleDto>(`/favorites/${materialId}`, {
      method: isFavorite ? 'POST' : 'DELETE',
      fallbackMessage: isFavorite
        ? 'Не удалось добавить материал в избранное'
        : 'Не удалось убрать материал из избранного',
    })
    return isFavorite
  },
}
