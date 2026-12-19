import type { LoginPayload, RegisterPayload } from '../../types'
import type { AuthService } from '../contracts'
import { ServiceError } from '../errors'
import { request } from './client'
import type { UserDto } from './dto'
import { toRegisterDto, toUser } from './mappers'

/** Авторизация через API (разделы 14-16 ТЗ) */
export const httpAuthService: AuthService = {
  async me() {
    const dto = await request<UserDto | null>('/auth/me', {
      fallbackMessage: 'Не удалось получить данные пользователя',
    })
    return dto ? toUser(dto) : null
  },

  async login(payload: LoginPayload) {
    const dto = await request<UserDto>('/auth/login', {
      method: 'POST',
      body: payload,
      fallbackMessage: 'Неверный email или пароль',
    })
    return toUser(dto)
  },

  async register(payload: RegisterPayload) {
    try {
      const dto = await request<UserDto>('/auth/register', {
        method: 'POST',
        body: toRegisterDto(payload),
        fallbackMessage: 'Не удалось создать аккаунт',
      })
      return toUser(dto)
    } catch (error) {
      // 409 — email занят: показываем ошибку рядом с полем email
      if (error instanceof ServiceError && error.status === 409) {
        throw new ServiceError(error.message, error.status, 'email')
      }
      throw error
    }
  },

  async logout() {
    await request<void>('/auth/logout', {
      method: 'POST',
      fallbackMessage: 'Не удалось выйти из аккаунта',
    })
  },
}
