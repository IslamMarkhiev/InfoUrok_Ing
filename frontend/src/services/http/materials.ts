import type { MaterialDraft, MaterialFilters, MaterialUpdateDraft } from '../../types'
import type { MaterialService } from '../contracts'
import { buildQuery, request } from './client'
import type { MaterialDetailDto, MaterialDto, MaterialStatsDto } from './dto'
import { toMaterial, toMaterialDetail, toMaterialStats, toMaterials } from './mappers'

const LOAD_ERROR = 'Не удалось загрузить материалы'

/** Материалы через API (раздел 23 ТЗ) */
export const httpMaterialService: MaterialService = {
  async list(filters: MaterialFilters) {
    const query = buildQuery({
      q: filters.query.trim() || undefined,
      grade: filters.grades,
      type: filters.types,
      subject: filters.subjects,
    })

    const dtos = await request<MaterialDto[]>(`/materials${query}`, {
      fallbackMessage: LOAD_ERROR,
    })
    return toMaterials(dtos)
  },

  async listPopular(limit) {
    // Отдельного эндпоинта нет: популярность считается по просмотрам
    const dtos = await request<MaterialDto[]>('/materials', { fallbackMessage: LOAD_ERROR })
    return toMaterials(dtos)
      .sort((first, second) => second.views - first.views)
      .slice(0, limit)
  },

  async getById(id) {
    const dto = await request<MaterialDetailDto>(`/materials/${id}`, {
      fallbackMessage: 'Материал не найден или был удалён',
    })
    return toMaterialDetail(dto)
  },

  async listMine() {
    const dtos = await request<MaterialDto[]>('/profile/materials', {
      fallbackMessage: 'Не удалось загрузить ваши материалы',
    })
    return toMaterials(dtos)
  },

  async create(draft: MaterialDraft) {
    const dto = await request<MaterialDto>('/materials', {
      method: 'POST',
      body: draft,
      fallbackMessage: 'Не удалось сохранить материал',
    })
    return toMaterial(dto)
  },

  async update(id: number, draft: MaterialUpdateDraft) {
    const dto = await request<MaterialDetailDto>(`/materials/${id}`, {
      method: 'PUT',
      body: draft,
      fallbackMessage: 'Не удалось сохранить изменения материала',
    })
    return toMaterialDetail(dto)
  },

  async remove(id: number) {
    await request<void>(`/materials/${id}`, {
      method: 'DELETE',
      fallbackMessage: 'Не удалось удалить материал',
    })
  },

  async registerView(id: number) {
    const dto = await request<MaterialStatsDto>(`/materials/${id}/view`, {
      method: 'POST',
      fallbackMessage: 'Не удалось зарегистрировать просмотр',
    })
    return toMaterialStats(dto)
  },

  async stats(id: number) {
    const dto = await request<MaterialStatsDto>(`/materials/${id}/stats`, {
      fallbackMessage: 'Не удалось загрузить статистику материала',
    })
    return toMaterialStats(dto)
  },
}
