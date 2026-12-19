import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

/**
 * Нативный select в оформлении платформы — используется только в формах
 * (выбор класса, предмета и типа материала). Фильтры разделов 6-9 ТЗ
 * строятся на модальных окнах, а не на `<select>`.
 */
export function Select({ invalid = false, className, children, ...rest }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          'w-full appearance-none rounded-xl border bg-surface px-3.5 py-2.5 pr-10 text-sm text-ink transition focus:outline-none focus:ring-4',
          invalid
            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
            : 'border-line-strong focus:border-brand-400 focus:ring-brand-100',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted"
        aria-hidden="true"
      />
    </div>
  )
}
