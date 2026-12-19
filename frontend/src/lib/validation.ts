import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../config/app'

/**
 * Валидация форм (раздел 14 ТЗ): обязательность полей, email, длина пароля,
 * совпадение паролей. Уникальность email проверяет backend (раздел 16 ТЗ).
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateRequired(value: string, message?: string): string | undefined {
  if (!value.trim()) {
    return message ?? 'Поле обязательно для заполнения'
  }
  return undefined
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) {
    return 'Укажите email'
  }
  if (!EMAIL_PATTERN.test(value.trim())) {
    return 'Укажите корректный email, например teacher@school.ru'
  }
  return undefined
}

export function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'Укажите пароль'
  }
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Пароль должен содержать минимум ${PASSWORD_MIN_LENGTH} символов`
  }
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Пароль должен быть не длиннее ${PASSWORD_MAX_LENGTH} символов`
  }
  return undefined
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | undefined {
  if (!confirmation) {
    return 'Повторите пароль'
  }
  if (password !== confirmation) {
    return 'Пароли не совпадают'
  }
  return undefined
}

export function validateName(value: string, field: string): string | undefined {
  if (!value.trim()) {
    return `Укажите ${field}`
  }
  return undefined
}
