import type { ProfileDraft } from '../../types'
import type { ProfileService } from '../contracts'
import { request } from './client'
import type { MaterialDownloadDto, ProfileStatsDto, UserDto } from './dto'
import { toDownloadRecord, toProfileUpdateDto, toUser } from './mappers'

const PROFILE_ERROR = 'Не удалось загрузить профиль'

/** Профиль через API (разделы 17-18 первого плана, разделы 34-36 второго) */
export const httpProfileService: ProfileService = {
  async get() {
    const dto = await request<UserDto>('/profile', { fallbackMessage: PROFILE_ERROR })
    return toUser(dto)
  },

  async update(draft: ProfileDraft) {
    const dto = await request<UserDto>('/profile', {
      method: 'PUT',
      body: toProfileUpdateDto(draft),
      fallbackMessage: 'Не удалось сохранить изменения',
    })
    return toUser(dto)
  },

  async stats() {
    // Счётчики отдаёт backend: материалы, избранное, просмотренные, скачанные (раздел 34)
    return request<ProfileStatsDto>('/profile/stats', { fallbackMessage: PROFILE_ERROR })
  },

  async downloads() {
    const dtos = await request<MaterialDownloadDto[]>('/profile/downloads', {
      fallbackMessage: 'Не удалось загрузить историю скачиваний',
    })
    return dtos.map(toDownloadRecord)
  },
}
