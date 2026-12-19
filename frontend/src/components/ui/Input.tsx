import type { InputHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Иконка слева (например, поиск) */
  icon?: LucideIcon
  invalid?: boolean
}

export function Input({ icon: Icon, invalid = false, className, ...rest }: InputProps) {
  const field = (
    <input
      className={cn(
        'w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink transition placeholder:text-ink-muted focus:outline-none focus:ring-4',
        invalid
          ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
          : 'border-line-strong focus:border-brand-400 focus:ring-brand-100',
        Icon && 'pl-10',
        className,
      )}
      {...rest}
    />
  )

  if (!Icon) {
    return field
  }

  return (
    <div className="relative">
      <Icon
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
        aria-hidden="true"
      />
      {field}
    </div>
  )
}
