import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export function Textarea({ invalid = false, className, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink transition placeholder:text-ink-muted focus:outline-none focus:ring-4',
        invalid
          ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
          : 'border-line-strong focus:border-brand-400 focus:ring-brand-100',
        className,
      )}
      {...rest}
    />
  )
}
