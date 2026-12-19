/**
 * Подсказки по форматам файлов для интерфейса загрузки (разделы 3, 7, 24).
 *
 * Источник правды — конфигурация backend (`backend/app/config.py`): сервер
 * всё равно проверяет расширение, сигнатуру, MIME-тип и размер. Здесь список
 * нужен только для атрибута `accept` и понятных сообщений до отправки.
 */

export const ACCEPTED_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
  '.rtf',
  '.csv',
  '.zip',
  '.rar',
  '.7z',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.mp3',
  '.wav',
  '.ogg',
  '.mp4',
  '.webm',
  '.mov',
] as const

export const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'] as const

/** Лимиты совпадают с backend: 50 МБ для файлов и 200 МБ для видео */
export const MAX_FILE_SIZE_MB = 50
export const MAX_VIDEO_SIZE_MB = 200

export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.join(',')

export function extensionOf(name: string): string {
  const dotIndex = name.lastIndexOf('.')
  return dotIndex === -1 ? '' : name.slice(dotIndex).toLowerCase()
}

export function isVideoFile(name: string): boolean {
  return (VIDEO_EXTENSIONS as readonly string[]).includes(extensionOf(name))
}

export function sizeLimitFor(name: string): number {
  return (isVideoFile(name) ? MAX_VIDEO_SIZE_MB : MAX_FILE_SIZE_MB) * 1024 * 1024
}

/** Проверка выбранного файла до отправки: понятное сообщение вместо ответа сервера */
export function validateSelectedFile(file: File): string | null {
  const extension = extensionOf(file.name)

  if (!extension) {
    return `«${file.name}»: у файла нет расширения`
  }
  if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(extension)) {
    return `«${file.name}»: формат ${extension} не поддерживается`
  }
  const limitBytes = sizeLimitFor(file.name)
  if (file.size > limitBytes) {
    return `«${file.name}»: файл больше ${formatLimit(limitBytes)}`
  }
  return null
}

function formatLimit(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} МБ`
}
