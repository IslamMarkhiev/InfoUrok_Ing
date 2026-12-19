import { Download, Film } from 'lucide-react'
import { useState } from 'react'
import { formatFileSize } from '../../lib/format'
import { apiUrl } from '../../services'
import type { MaterialFile } from '../../types'

interface VideoPlayerProps {
  file: MaterialFile
}

/**
 * HTML5-плеер видеоурока (разделы 16, 25 второго плана).
 *
 * Видео отдаётся backend-эндпоинтом `/material-files/{id}/content` с поддержкой
 * Range-запросов, поэтому браузер сам решает, сколько данных загрузить,
 * и умеет перематывать. Просмотр не считается скачиванием (раздел 17).
 */
export function VideoPlayer({ file }: VideoPlayerProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
      <video
        controls
        preload="metadata"
        className="aspect-video w-full rounded-xl bg-ink/90"
        src={apiUrl(`/material-files/${file.id}/content`)}
        onError={() => {
          setFailed(true)
        }}
      >
        Ваш браузер не поддерживает воспроизведение видео.
      </video>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm text-ink-soft">
          <Film className="size-4" aria-hidden="true" />
          {file.originalName} · {formatFileSize(file.fileSize)}
        </span>

        <a
          href={apiUrl(`/material-files/${file.id}/download`)}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition hover:border-brand-300 hover:text-brand-700"
        >
          <Download className="size-4" aria-hidden="true" />
          Скачать видео
        </a>
      </div>

      {failed ? (
        <p role="status" className="text-sm text-ink-muted">
          Файл-заглушка не воспроизводится: загрузите настоящий .mp4/.webm/.mov через форму создания
          материала или положите файл в backend/uploads/videos/ и пересоздайте базу.
        </p>
      ) : null}
    </div>
  )
}
