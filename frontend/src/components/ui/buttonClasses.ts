import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'subtle'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:hover:bg-brand-600',
  secondary: 'bg-ink text-white hover:bg-ink-soft disabled:hover:bg-ink',
  outline:
    'border border-line-strong bg-surface text-ink hover:border-brand-300 hover:text-brand-700',
  ghost: 'text-ink-soft hover:bg-brand-50 hover:text-brand-700',
  subtle: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}

/**
 * Классы кнопки вынесены отдельно от компонента:
 * используются и для ссылок `<Link>` с видом кнопки.
 */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string,
): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition duration-150 disabled:cursor-not-allowed disabled:opacity-60',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    extra,
  )
}
