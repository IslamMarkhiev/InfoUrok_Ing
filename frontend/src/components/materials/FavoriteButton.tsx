import { Heart } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useFavorites } from '../../hooks/useFavorites'
import { cn } from '../../lib/cn'
import { getErrorMessage } from '../../services'

interface FavoriteButtonProps {
  materialId: number
  /** icon — сердечко на карточке, full — кнопка на странице материала */
  variant?: 'icon' | 'full'
  className?: string
}

/** Добавление в избранное: ♡ → ♥ (раздел 19 ТЗ) */
export function FavoriteButton({ materialId, variant = 'icon', className }: FavoriteButtonProps) {
  const { status } = useAuth()
  const { isFavorite, toggle } = useFavorites()
  const navigate = useNavigate()
  const location = useLocation()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const active = isFavorite(materialId)

  const handleClick = async () => {
    if (status !== 'authenticated') {
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } })
      return
    }

    setPending(true)
    setError(null)
    try {
      await toggle(materialId)
    } catch (caught: unknown) {
      setError(getErrorMessage(caught, 'Не удалось обновить избранное'))
    } finally {
      setPending(false)
    }
  }

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={active}
        title={error ?? undefined}
        className={cn(
          'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition disabled:opacity-60',
          active
            ? 'border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
            : 'border border-line-strong bg-surface text-ink hover:border-brand-300 hover:text-brand-700',
          className,
        )}
      >
        <Heart
          className={cn('size-4', active && 'fill-rose-500 text-rose-500')}
          aria-hidden="true"
        />
        {active ? 'В избранном' : 'Добавить в избранное'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-pressed={active}
      aria-label={active ? 'Убрать из избранного' : 'Добавить в избранное'}
      title={error ?? (active ? 'Убрать из избранного' : 'Добавить в избранное')}
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-ink-muted transition hover:border-line hover:bg-canvas hover:text-rose-500',
        active && 'text-rose-500',
        className,
      )}
    >
      <Heart className={cn('size-5 transition', active && 'fill-rose-500')} aria-hidden="true" />
    </button>
  )
}
