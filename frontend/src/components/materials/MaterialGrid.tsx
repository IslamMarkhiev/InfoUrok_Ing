import type { ReactNode } from 'react'
import type { Material } from '../../types'
import { Skeleton } from '../ui/Spinner'
import { EmptyState, ErrorState } from '../ui/States'
import { MaterialCard } from './MaterialCard'

const SKELETON_COUNT = 6

interface MaterialGridProps {
  materials: Material[]
  loading: boolean
  error: string | null
  onRetry?: () => void
  emptyTitle: string
  emptyDescription?: string
  emptyAction?: ReactNode
  /** Кнопки управления материалом (для страницы «Мои материалы») */
  showOwnerActions?: boolean
  onDeleteMaterial?: (material: Material) => void
}

/** Сетка карточек с состояниями загрузки, ошибки и пустого списка (раздел 27 ТЗ) */
export function MaterialGrid({
  materials,
  loading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  showOwnerActions = false,
  onDeleteMaterial,
}: MaterialGridProps) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <MaterialCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (error) {
    return <ErrorState description={error} onRetry={onRetry} />
  }

  if (materials.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {materials.map((material) => (
        <MaterialCard
          key={material.id}
          material={material}
          showOwnerActions={showOwnerActions}
          onDelete={onDeleteMaterial}
        />
      ))}
    </div>
  )
}

function MaterialCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <Skeleton className="h-7 w-28 rounded-full" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-9 w-full rounded-xl" />
    </div>
  )
}
