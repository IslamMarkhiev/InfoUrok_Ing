import { ArrowLeft, Building2, CalendarDays, CircleCheck, Download, Eye, Pencil } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Container } from '../components/layout/Container'
import { FavoriteButton } from '../components/materials/FavoriteButton'
import { FileList } from '../components/materials/FileList'
import { VideoPlayer } from '../components/materials/VideoPlayer'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { buttonClasses } from '../components/ui/buttonClasses'
import { Skeleton } from '../components/ui/Spinner'
import { ErrorState } from '../components/ui/States'
import {
  gradeLabel,
  materialHeading,
  materialTypeIcon,
  materialTypeLabel,
  materialTypeTone,
  subjectLabel,
} from '../data/catalog'
import { isVideoFile } from '../data/uploads'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../hooks/useAuth'
import { useViewed } from '../hooks/useViewed'
import { formatDate, formatNumber, userFullName } from '../lib/format'
import { materialService } from '../services'
import type { MaterialStats } from '../types'

/** Страница материала (раздел 12 первого плана, разделы 25-26 второго плана) */
export function MaterialPage() {
  const { id } = useParams<{ id: string }>()
  const materialId = Number(id)
  const { user } = useAuth()
  const { markViewed } = useViewed()
  const load = useCallback(() => materialService.getById(materialId), [materialId])
  const { data: material, loading, error, reload } = useAsyncData(
    load,
    `material:${id}`,
    'Материал не найден или был удалён',
  )

  const [stats, setStats] = useState<MaterialStats | null>(null)

  // Открытие страницы регистрирует просмотр (разделы 9, 10): повторные
  // обновления в течение окна дедупликации не увеличивают счётчик.
  useEffect(() => {
    if (!Number.isFinite(materialId)) {
      return
    }

    let active = true
    materialService
      .registerView(materialId)
      .then((result) => {
        if (active) {
          setStats(result)
          markViewed(materialId)
        }
      })
      .catch(() => {
        if (active) {
          materialService
            .stats(materialId)
            .then((result) => {
              if (active) setStats(result)
            })
            .catch(() => undefined)
        }
      })

    return () => {
      active = false
    }
  }, [materialId, markViewed])

  if (loading) {
    return (
      <Container className="py-10">
        <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 sm:p-8">
          <Skeleton className="h-7 w-40 rounded-full" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="flex gap-3">
            <Skeleton className="h-11 w-36 rounded-xl" />
            <Skeleton className="h-11 w-52 rounded-xl" />
          </div>
        </div>
      </Container>
    )
  }

  if (error || !material) {
    return (
      <Container className="py-10">
        <ErrorState
          title="Материал недоступен"
          description={error ?? 'Материал не найден или был удалён'}
          onRetry={reload}
        />
        <div className="mt-6 flex justify-center">
          <Link to="/" className={buttonClasses('outline', 'md')}>
            Вернуться к списку материалов
          </Link>
        </div>
      </Container>
    )
  }

  const files = material.files
  const videoFiles = files.filter((file) => isVideoFile(file.originalName))
  const documentFiles = files.filter((file) => !isVideoFile(file.originalName))

  return (
    <Container className="py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-brand-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Все материалы
      </Link>

      <article className="mt-4 flex flex-col gap-6 rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-3">
          <Badge tone={materialTypeTone(material.type)} icon={materialTypeIcon(material.type)}>
            {materialTypeLabel(material.type)}
          </Badge>
          <p className="text-sm font-medium tracking-wide text-ink-muted uppercase">
            {materialHeading(material.type, material.subject)}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {material.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
          <span className="rounded-full bg-canvas px-3 py-1.5">{gradeLabel(material.grade)}</span>
          <span className="rounded-full bg-canvas px-3 py-1.5">
            {subjectLabel(material.subject)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <CalendarDays className="size-4" aria-hidden="true" />
            {formatDate(material.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <Eye className="size-4" aria-hidden="true" />
            Просмотров: {formatNumber(stats?.views ?? material.views)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <Download className="size-4" aria-hidden="true" />
            Скачиваний: {formatNumber(stats?.downloads ?? material.downloadsCount)}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-ink">Описание материала</h2>
          <p className="text-sm leading-relaxed text-ink-soft">{material.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FavoriteButton materialId={material.id} variant="full" />
          {user?.id === material.authorId ? (
            <Link
              to={`/profile/materials/${material.id}/edit`}
              className={buttonClasses('outline', 'md')}
            >
              <Pencil className="size-4" aria-hidden="true" />
              Редактировать материал
            </Link>
          ) : null}
        </div>

        {stats?.isViewed ? (
          <p className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2 text-sm text-emerald-700">
            <CircleCheck className="size-4" aria-hidden="true" />
            Вы уже просматривали этот материал
          </p>
        ) : null}

        {videoFiles.length > 0 ? (
          <div className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-ink">Видео</h2>
            {videoFiles.map((file) => (
              <VideoPlayer key={file.id} file={file} />
            ))}
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-ink">Файлы материала</h2>
          <FileList
            files={documentFiles}
            emptyText={
              videoFiles.length > 0
                ? 'К этому материалу приложено только видео.'
                : 'Автор пока не приложил файлы к этому материалу.'
            }
          />
        </div>

        <div className="flex flex-col gap-4 rounded-card border border-line bg-canvas/60 p-5 sm:flex-row sm:items-center">
          <Avatar
            firstName={material.author.firstName}
            lastName={material.author.lastName}
            avatar={material.author.avatar}
            size="lg"
          />
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">Автор</p>
            <p className="text-base font-semibold text-ink">{userFullName(material.author)}</p>
            <p className="text-sm text-ink-soft">{material.author.job || 'Должность не указана'}</p>
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <Building2 className="size-4" aria-hidden="true" />
              {material.author.organization || 'Учреждение не указано'}
            </span>
          </div>
        </div>
      </article>
    </Container>
  )
}
