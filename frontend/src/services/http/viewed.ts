import type { ViewedService } from '../contracts'
import { request } from './client'
import type { MaterialViewedDto } from './dto'
import { toViewedMaterial } from './mappers'

const LOAD_ERROR = 'Не удалось загрузить просмотренные материалы'

/** Просмотренные материалы (разделы 11, 35 второго плана) */
export const httpViewedService: ViewedService = {
  async ids() {
    const dtos = await request<MaterialViewedDto[]>('/profile/viewed', {
      fallbackMessage: LOAD_ERROR,
    })
    return dtos.map((dto) => dto.id)
  },

  async list() {
    const dtos = await request<MaterialViewedDto[]>('/profile/viewed', {
      fallbackMessage: LOAD_ERROR,
    })
    return dtos.map(toViewedMaterial)
  },
}
