import type { User } from '../types'

const numberFormat = new Intl.NumberFormat('ru-RU')
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** 1245 → «1 245» (просмотры на карточке, раздел 11 ТЗ) */
export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

/** ISO → «14 февраля 2026 г.» (страница материала, раздел 12 ТЗ) */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}

/** «Иван Иванов» */
export function userFullName(user: Pick<User, 'firstName' | 'lastName'>): string {
  return `${user.firstName} ${user.lastName}`.trim()
}

/** Инициалы для аватара: «ИИ» */
export function userInitials(user: Pick<User, 'firstName' | 'lastName'>): string {
  const first = user.firstName.trim().charAt(0)
  const last = user.lastName.trim().charAt(0)
  return `${first}${last}`.toUpperCase()
}

/** «материал / материала / материалов» */
export function pluralize(count: number, forms: [string, string, string]): string {
  const absolute = Math.abs(count) % 100
  const lastDigit = absolute % 10
  if (absolute > 10 && absolute < 20) {
    return forms[2]
  }
  if (lastDigit > 1 && lastDigit < 5) {
    return forms[1]
  }
  if (lastDigit === 1) {
    return forms[0]
  }
  return forms[2]
}

/** «5 материалов» */
export function materialsCountLabel(count: number): string {
  return `${formatNumber(count)} ${pluralize(count, ['материал', 'материала', 'материалов'])}`
}

/** «5,4 МБ» — размер файла в списке файлов материала (раздел 25 второго плана) */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${Math.max(bytes, 0)} Б`
  }

  const units = ['КБ', 'МБ', 'ГБ']
  let value = bytes / 1024
  let unitIndex = 0

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }

  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10
  return `${String(rounded).replace('.', ',')} ${units[unitIndex]}`
}

/** «Сегодня, 14:32» или «14 февраля, 09:00» — история скачиваний (раздел 36) */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (isToday) {
    return `Сегодня, ${time}`
  }

  const dayAndMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date)
  return `${dayAndMonth}, ${time}`
}
