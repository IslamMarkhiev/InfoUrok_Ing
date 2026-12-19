import { extractErrorMessage, apiUrl } from './client'
import type { MaterialFileDto } from './dto'
import { toMaterialFile } from './mappers'
import type { UploadCallbacks } from '../contracts'
import { ServiceError } from '../errors'

/**
 * Загрузка файлов материала (раздел 6 второго плана).
 *
 * Используется XMLHttpRequest: только он позволяет показать прогресс отправки
 * (fetch прогресс загрузки не отдаёт).
 */
export function uploadMaterialFiles(
  materialId: number,
  files: File[],
  callbacks: UploadCallbacks = {},
): Promise<MaterialFileDto[]> {
  const form = new FormData()
  for (const file of files) {
    form.append('files', file, file.name)
  }

  // Вне браузера (например, в проверочных сценариях) XHR недоступен —
  // используем fetch без прогресса: результат и проверки те же.
  if (typeof XMLHttpRequest === 'undefined') {
    return uploadWithFetch(materialId, form, callbacks)
  }

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', apiUrl(`/materials/${materialId}/files`))
    request.withCredentials = true

    if (callbacks.onProgress) {
      const report = callbacks.onProgress
      request.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          report(Math.round((event.loaded / event.total) * 100))
        }
      })
    }

    request.addEventListener('load', () => {
      let payload: unknown = null
      try {
        payload = JSON.parse(request.responseText)
      } catch {
        payload = null
      }

      if (request.status >= 200 && request.status < 300 && Array.isArray(payload)) {
        resolve(payload as MaterialFileDto[])
        return
      }

      reject(
        new ServiceError(
          extractErrorMessage(payload, 'Не удалось загрузить файлы'),
          request.status,
        ),
      )
    })

    request.addEventListener('error', () => {
      reject(new ServiceError('Нет связи с сервером. Проверьте, что backend запущен.', 0))
    })

    request.send(form)
  })
}

async function uploadWithFetch(
  materialId: number,
  form: FormData,
  callbacks: UploadCallbacks,
): Promise<MaterialFileDto[]> {
  let response: Response
  try {
    response = await fetch(apiUrl(`/materials/${materialId}/files`), {
      method: 'POST',
      body: form,
      credentials: 'include',
    })
  } catch {
    throw new ServiceError('Нет связи с сервером. Проверьте, что backend запущен.', 0)
  }

  callbacks.onProgress?.(100)

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok || !Array.isArray(payload)) {
    throw new ServiceError(
      extractErrorMessage(payload, 'Не удалось загрузить файлы'),
      response.status,
    )
  }

  return payload as MaterialFileDto[]
}

export { toMaterialFile }
