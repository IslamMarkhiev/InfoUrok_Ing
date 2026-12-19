/**
 * Ошибка уровня сервиса: одинаково выглядит для mock-реализации (этап 1-3)
 * и для HTTP-реализации (этап 4+), поэтому UI не зависит от источника данных.
 */
export class ServiceError extends Error {
  status: number
  /** Поле формы, к которому относится ошибка (для inline-подсказок) */
  field?: string

  constructor(message: string, status = 400, field?: string) {
    super(message)
    this.name = 'ServiceError'
    this.status = status
    this.field = field
  }
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ServiceError || error instanceof Error) {
    return error.message
  }
  return fallback
}
