import { ArrowRight, CircleCheck, Download, Eye, Paperclip, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  gradeLabel,
  materialTypeIcon,
  materialTypeLabel,
  materialTypeSummary,
  materialTypeTone,
} from '../../data/catalog'
import { useViewed } from '../../hooks/useViewed'
import { formatNumber, userFullName } from '../../lib/format'
import type { Material } from '../../types'
import { Badge } from '../ui/Badge'
import { buttonClasses } from '../ui/buttonClasses'
import { FavoriteButton } from './FavoriteButton'

interface MaterialCardProps {
  material: Material
  /** Кнопки «Редактировать» и «Удалить» для страницы «Мои материалы» */
  showOwnerActions?: boolean
  onDelete?: (material: Material) => void
}

/** Карточка материала (раздел 11 первого плана, разделы 26, 37 второго плана) */
export function MaterialCard({ material, showOwnerActions = false, onDelete }: MaterialCardProps) {
  const { isViewed } = useViewed()
  const viewed = isViewed(material.id)

  return (
    <article className="group flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-5 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <Badge tone={materialTypeTone(material.type)} icon={materialTypeIcon(material.type)}>
          {materialTypeLabel(material.type)}
        </Badge>
        <FavoriteButton materialId={material.id} />
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
          {materialTypeSummary(material.type, material.subject)}
        </p>
        <h3 className="text-base font-semibold text-ink">
          <Link to={`/materials/${material.id}`} className="transition hover:text-brand-700">
            {material.title}
          </Link>
        </h3>
      </div>

      <p className="line-clamp-2 text-sm text-ink-soft">{material.description}</p>

      {viewed ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
          <CircleCheck className="size-3.5" aria-hidden="true" />
          Просмотрено
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
        <span>{gradeLabel(material.grade)}</span>
        <span>Автор: {userFullName(material.author)}</span>
        <span className="inline-flex items-center gap-1" title="Просмотры">
          <Eye className="size-4" aria-hidden="true" />
          {formatNumber(material.views)}
        </span>
        <span className="inline-flex items-center gap-1" title="Файлы материала">
          <Paperclip className="size-4" aria-hidden="true" />
          {formatNumber(material.filesCount)}
        </span>
        <span className="inline-flex items-center gap-1" title="Скачивания">
          <Download className="size-4" aria-hidden="true" />
          {formatNumber(material.downloadsCount)}
        </span>
      </div>

      {showOwnerActions ? (
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/profile/materials/${material.id}/edit`}
            className={buttonClasses('outline', 'sm', 'flex-1')}
          >
            <Pencil className="size-4" aria-hidden="true" />
            Редактировать
          </Link>
          {onDelete ? (
            <button
              type="button"
              onClick={() => {
                onDelete(material)
              }}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-line-strong px-3 text-sm font-medium text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Удалить
            </button>
          ) : null}
        </div>
      ) : null}

      <Link to={`/materials/${material.id}`} className={buttonClasses('outline', 'sm', 'w-full')}>
        Подробнее
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  )
}
