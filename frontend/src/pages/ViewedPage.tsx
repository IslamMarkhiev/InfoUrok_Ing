import { CircleCheck } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../components/ui/buttonClasses'
import { Skeleton } from '../components/ui/Spinner'
import { EmptyState, ErrorState } from '../components/ui/States'
import { gradeLabel, materialTypeIcon, materialTypeLabel, subjectLabel } from '../data/catalog'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatDateTime, materialsCountLabel } from '../lib/format'
import { viewedService } from '../services'

/**
 * Просмотренные материалы (раздел 35 второго плана).
 * Список формируется из событий material_views, свежие просмотры — первыми.
 */
export function ViewedPage() {
  const load = useCallback(() => viewedService.list(), [])
  const { data, loading, error, reload } = useAsyncData(
    load,
    'viewed-materials',
    'Не удалось загрузить просмотренные материалы',
  )
  const materials = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-ink">Просмотренные</h2>
        <p className="text-sm text-ink-muted">
          {loading ? 'Загружаем...' : `${materialsCountLabel(materials.length)} · последние просмотренные сверху`}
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
      ) : materials.length === 0 ? (
        <EmptyState
          title="Вы пока ничего не смотрели"
          description="Откройте любой материал из каталога — он появится здесь."
          icon={CircleCheck}
          action={
            <Link to="/" className={buttonClasses('outline', 'md')}>
              Перейти к материалам
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line">
          {materials.map((material) => {
            const TypeIcon = materialTypeIcon(material.type)

            return (
              <li
                key={material.id}
                className="flex flex-wrap items-center gap-3 bg-surface px-4 py-3"
              >
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700"
                  aria-hidden="true"
                >
                  <TypeIcon className="size-4.5" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col">
                  <Link
                    to={`/materials/${material.id}`}
                    className="truncate text-sm font-medium text-ink transition hover:text-brand-700"
                  >
                    {material.title}
                  </Link>
                  <span className="text-xs text-ink-muted">
                    {materialTypeLabel(material.type)} · {subjectLabel(material.subject)} ·{' '}
                    {gradeLabel(material.grade)}
                  </span>
                </div>

                <span className="text-xs text-ink-muted">
                  Просмотрено: {formatDateTime(material.viewedAt)}
                </span>

                <Link
                  to={`/materials/${material.id}`}
                  className={buttonClasses('outline', 'sm')}
                >
                  Открыть
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
