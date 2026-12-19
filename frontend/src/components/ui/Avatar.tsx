import { cn } from '../../lib/cn'
import { userInitials } from '../../lib/format'

const COLOR_CLASSES = [
  'bg-brand-100 text-brand-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
] as const

const SIZE_CLASSES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-20 text-2xl',
} as const

interface AvatarProps {
  firstName: string
  lastName: string
  avatar?: string | null
  size?: keyof typeof SIZE_CLASSES
  className?: string
}

/** Аватар: инициалы на стабильном мягком цвете (загрузка файлов вне первого этапа) */
export function Avatar({
  firstName,
  lastName,
  avatar,
  size = 'md',
  className,
}: AvatarProps) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={`${firstName} ${lastName}`}
        className={cn('rounded-full object-cover', SIZE_CLASSES[size], className)}
      />
    )
  }

  const seed = `${firstName}${lastName}`
  let hash = 0
  for (const char of seed) {
    hash = (hash + char.charCodeAt(0)) % 997
  }
  const color = COLOR_CLASSES[hash % COLOR_CLASSES.length]

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center rounded-full font-semibold',
        SIZE_CLASSES[size],
        color,
        className,
      )}
    >
      {userInitials({ firstName, lastName })}
    </span>
  )
}
