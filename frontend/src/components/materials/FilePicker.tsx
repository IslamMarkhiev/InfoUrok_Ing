import { Paperclip, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ACCEPT_ATTRIBUTE, validateSelectedFile } from '../../data/uploads'
import { formatFileSize } from '../../lib/format'
import { Button } from '../ui/Button'
import { FileTypeIcon } from './FileTypeIcon'

interface FilePickerProps {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
  /** Процент загрузки, пока идёт отправка (раздел 43, подэтап 2.9) */
  progress?: number | null
}

/**
 * Выбор файлов материала (разделы 6, 24 второго плана):
 * несколько файлов, список выбранных с размерами, «Удалить» и «+ Добавить ещё файл».
 */
export function FilePicker({ files, onChange, disabled = false, progress = null }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<string[]>([])

  const openDialog = () => {
    inputRef.current?.click()
  }

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    event.target.value = ''

    if (selected.length === 0) {
      return
    }

    const messages: string[] = []
    const accepted: File[] = []

    for (const file of selected) {
      const problem = validateSelectedFile(file)
      if (problem) {
        messages.push(problem)
      } else {
        accepted.push(file)
      }
    }

    setErrors(messages)
    if (accepted.length > 0) {
      onChange([...files, ...accepted])
    }
  }

  const removeAt = (index: number) => {
    onChange(files.filter((_, fileIndex) => fileIndex !== index))
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT_ATTRIBUTE}
        className="sr-only"
        onChange={handleSelect}
        disabled={disabled}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={openDialog} disabled={disabled}>
          <Paperclip className="size-4" aria-hidden="true" />
          {files.length === 0 ? 'Выбрать файлы' : '+ Добавить ещё файл'}
        </Button>
        <span className="text-sm text-ink-muted">
          {files.length > 0
            ? `Выбрано файлов: ${files.length}`
            : 'Документы, таблицы, презентации, изображения, аудио, архивы и видео'}
        </span>
      </div>

      {progress !== null ? (
        <div className="flex flex-col gap-1">
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>
          <span className="text-xs text-ink-muted">Загрузка файлов: {progress}%</span>
        </div>
      ) : null}

      {files.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-3 bg-surface px-4 py-3">
              <FileTypeIcon extension={file.name.slice(file.name.lastIndexOf('.')).toLowerCase()} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-ink" title={file.name}>
                  {file.name}
                </span>
                <span className="text-xs text-ink-muted">{formatFileSize(file.size)}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  removeAt(index)
                }}
                disabled={disabled}
                aria-label={`Убрать файл ${file.name}`}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-line-strong text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {errors.length > 0 ? (
        <ul className="flex flex-col gap-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}

      {files.length > 0 ? (
        <button
          type="button"
          onClick={openDialog}
          disabled={disabled}
          className="inline-flex items-center gap-2 self-start rounded-xl px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50 disabled:opacity-60"
        >
          <Plus className="size-4" aria-hidden="true" />
          Добавить ещё файл
        </button>
      ) : null}
    </div>
  )
}
