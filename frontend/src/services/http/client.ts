import { ServiceError } from '../errors'

/**
 * Единый HTTP-клиент для работы с backend (FastAPI).
 *
 * Базовый адрес по умолчанию `/api` — запросы идут через прокси Vite
 * (см. `vite.config.ts`), поэтому cookie сессии работает как same-origin.
 * Переменная `VITE_API_BASE` позволяет указать абсолютный адрес API.
 */
const API_BASE: string = import.meta.env.VITE_API_BASE ?? '/api'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  /** Сообщение, если сервер не вернул пояснение в поле detail */
  fallbackMessage?: string
}

export function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const detail = (payload as { detail: unknown }).detail

    if (typeof detail === 'string') {
      return detail
    }

    // Ошибки валидации Pydantic приходят массивом: показываем общее понятное сообщение
    if (Array.isArray(detail) && detail.length > 0) {
      return 'Проверьте правильность заполнения полей формы'
    }
  }

  return fallback
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, fallbackMessage = 'Не удалось выполнить запрос' } = options

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ServiceError(
      'Нет связи с сервером. Проверьте, что backend запущен на 127.0.0.1:8000.',
      0,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await readJson(response)

  if (!response.ok) {
    throw new ServiceError(extractErrorMessage(payload, fallbackMessage), response.status)
  }

  return payload as T
}

/** Абсолютный адрес эндпоинта API — используется для ссылок скачивания файлов */
export function apiUrl(path: string): string {
  return `${API_BASE}${path}`
}

/** Сборка строки запроса: массивы превращаются в повторяющиеся параметры */
export function buildQuery(
  params: Record<string, string | string[] | undefined>,
): string {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.filter(Boolean).forEach((item) => {
        search.append(key, item)
      })
    } else if (value) {
      search.set(key, value)
    }
  })

  const query = search.toString()
  return query ? `?${query}` : ''
}
