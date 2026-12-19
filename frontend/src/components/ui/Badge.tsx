import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SoftTone } from '../../data/catalog'
import { cn } from '../../lib/cn'

const TONE_CLASSES: Record<SoftTone, string> = {
  brand: 'border-brand-100 bg-brand-50 text-brand-700',
  sky: 'border-sky-100 bg-sky-50 text-sky-700',
  emerald: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-100 bg-amber-50 text-amber-700',
  violet: 'border-violet-100 bg-violet-50 text-violet-700',
  rose: 'border-rose-100 bg-rose-50 text-rose-700',
  teal: 'border-teal-100 bg-teal-50 text-teal-700',
  slate: 'border-slate-200 bg-slate-100 text-slate-700',
}

interface BadgeProps {
  tone?: SoftTone
  icon?: LucideIcon
  className?: string
  children: ReactNode
}

/** Метка типа материала — мягкие оттенки без «кислотности» (раздел 3 ТЗ) */
export function Badge({ tone = 'slate', icon: Icon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
