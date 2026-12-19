import { Download } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { FileTypeIcon } from '../components/materials/FileTypeIcon'
import { buttonClasses } from '../components/ui/buttonClasses'
import { Skeleton } from '../components/ui/Spinner'
import { EmptyState, ErrorState } from '../components/ui/States'
import { extensionOf } from '../data/uploads'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatDateTime, pluralize } from '../lib/format'
import { apiUrl, profileService } from '../services'

/**
 * История скачиваний (раздел 36 второго плана):
 * название материала, имя файла и дата скачивания.
 */
export function DownloadsPage() {
  const load = useCallback(() => profileService.downloads(), [])
  const { data, loading, error, reload } = useAsyncData(
    load,
    'profile-downloads',
    'Не удалось загрузить историю скачиваний',
  )
  const records = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-ink">Скачанные</h2>
        <p className="text-sm text-ink-muted">
          {loading
            ? 'Загружаем...'
            : `${records.length} ${pluralize(records.length, ['скачивание', 'скачивания', 'скачиваний'])} · свежие сверху`}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-card" />
          ))}
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          title="Вы пока ничего не скачивали"
          description="Скачайте файл материала — запись появится в этой истории."
          icon={Download}
          action={
            <Link to="/" className={buttonClasses('outline', 'md')}>
              Перейти к материалам
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line">
          {records.map((record) => (
            <li
              key={`${record.fileId}-${record.downloadedAt}`}
              className="flex flex-wrap items-center gap-3 bg-surface px-4 py-3"
            >
              <FileTypeIcon extension={extensionOf(record.fileName)} />

              <div className="flex min-w-0 flex-1 flex-col">
                <Link
                  to={`/materials/${record.materialId}`}
                  className="truncate text-sm font-medium text-ink transition hover:text-brand-700"
                >
                  {record.materialTitle}
                </Link>
                <span className="truncate text-xs text-ink-muted" title={record.fileName}>
                  {record.fileName}
                </span>
              </div>

              <span className="text-xs text-ink-muted">{formatDateTime(record.downloadedAt)}</span>

              <a
                href={apiUrl(`/material-files/${record.fileId}/download`)}
                className={buttonClasses('outline', 'sm')}
              >
                Скачать снова
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
