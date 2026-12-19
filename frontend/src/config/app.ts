/**
 * Конфигурация продукта: название и тексты вынесены сюда,
 * чтобы их можно было изменить в одном месте (требование раздела 4 ТЗ).
 */

export const APP_NAME = 'EduSpace'
export const APP_TAGLINE = 'Материалы для обучения в одном месте'
export const APP_DESCRIPTION =
  'Находите готовые материалы для уроков, создавайте собственные и используйте ИИ-инструменты.'

/** Навигация в шапке */
export const NAV_LINKS = [
  { to: '/ai', label: 'AI Assistant' },
] as const

/** Пункты меню пользователя (раздел 4 ТЗ) */
export const USER_MENU_LINKS = [
  { to: '/profile', label: 'Профиль' },
  { to: '/profile/materials', label: 'Мои материалы' },
  { to: '/settings', label: 'Настройки' },
] as const

/** Текст-заглушка ИИ-функций (раздел 13 ТЗ) */
export const AI_STUB_MESSAGE = 'ИИ-функция пока находится в разработке.'

/** Текст-заглушка восстановления пароля (раздел 15 ТЗ) */
export const PASSWORD_RESET_STUB_MESSAGE =
  'Восстановление пароля пока находится в разработке. Обратитесь в поддержку платформы.'

/** Минимальная длина пароля (раздел 14 ТЗ) */
export const PASSWORD_MIN_LENGTH = 8
/** bcrypt корректно работает с паролем до 72 байт */
export const PASSWORD_MAX_LENGTH = 72
