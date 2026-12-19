import { Inbox, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface StateBlockProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

function StateBlock({ icon: Icon, title, description, action, className }: StateBlockProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-line-strong bg-surface px-6 py-14 text-center',
        className,
      )}
    >
      {Icon ? (
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      ) : null}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description ? (
        <p className="max-w-md text-sm text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-1 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  icon?: LucideIcon
}

/** Пустое состояние (раздел 27 ТЗ) */
export function EmptyState({ title, description, action, icon = Inbox }: EmptyStateProps) {
  return <StateBlock icon={icon} title={title} description={description} action={action} />
}

interface ErrorStateProps {
  title?: string
  description: string
  onRetry?: () => void
  retryLabel?: string
}

/** Состояние ошибки (раздел 27 ТЗ) */
export function ErrorState({
  title = 'Что-то пошло не так',
  description,
  onRetry,
  retryLabel = 'Повторить',
}: ErrorStateProps) {
  return (
    <StateBlock
      icon={TriangleAlert}
      title={title}
      description={description}
      className="border-rose-200 bg-rose-50/40"
      action={
        onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:border-brand-300 hover:text-brand-700"
          >
            {retryLabel}
          </button>
        ) : null
      }
    />
  )
}
