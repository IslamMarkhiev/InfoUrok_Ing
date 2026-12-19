import { Download, Trash2 } from 'lucide-react'
import { formatFileSize } from '../../lib/format'
import { apiUrl } from '../../services'
import type { MaterialFile } from '../../types'
import { FileTypeIcon } from './FileTypeIcon'

interface FileListProps {
  files: MaterialFile[]
  /** Передаётся автору материала: позволяет удалять файлы (раздел 28) */
  onDelete?: (fileId: number) => void
  deletingFileId?: number | null
  emptyText?: string
}

/** Список файлов материала с размерами и кнопкой скачивания (раздел 25) */
export function FileList({
  files,
  onDelete,
  deletingFileId = null,
  emptyText = 'У этого материала пока нет файлов.',
}: FileListProps) {
  if (files.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-line-strong bg-canvas/50 px-4 py-6 text-center text-sm text-ink-muted">
        {emptyText}
      </p>
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line">
      {files.map((file) => (
        <li key={file.id} className="flex flex-wrap items-center gap-3 bg-surface px-4 py-3">
          <FileTypeIcon extension={file.extension} />

          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-ink" title={file.originalName}>
              {file.originalName}
            </span>
            <span className="text-xs text-ink-muted">
              {file.extension.replace('.', '').toUpperCase()} · {formatFileSize(file.fileSize)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={apiUrl(`/material-files/${file.id}/download`)}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition hover:border-brand-300 hover:text-brand-700"
            >
              <Download className="size-4" aria-hidden="true" />
              Скачать
            </a>

            {onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(file.id)
                }}
                disabled={deletingFileId === file.id}
                aria-label={`Удалить файл ${file.originalName}`}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-line-strong text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
