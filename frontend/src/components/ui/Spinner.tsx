import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label = 'Загрузка' }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-ink-muted">
      <LoaderCircle className={cn('size-5 animate-spin text-brand-600', className)} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <span className={cn('block animate-pulse rounded-lg bg-line/80', className)} aria-hidden="true" />
}
