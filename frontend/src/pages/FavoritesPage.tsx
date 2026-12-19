import { Heart } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { MaterialGrid } from '../components/materials/MaterialGrid'
import { buttonClasses } from '../components/ui/buttonClasses'
import { useAsyncData } from '../hooks/useAsyncData'
import { useFavorites } from '../hooks/useFavorites'
import { materialsCountLabel } from '../lib/format'
import { favoriteService } from '../services'

/** Избранное пользователя (раздел 19 ТЗ) */
export function FavoritesPage() {
  const { ids } = useFavorites()
  const load = useCallback(() => favoriteService.list(), [])
  const { data, loading, error, reload } = useAsyncData(
    load,
    // Список перезагружается, когда меняется состав избранного
    `favorites:${ids.join(',')}`,
    'Не удалось загрузить избранное',
  )
  const materials = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Избранное</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {loading ? 'Загружаем...' : materialsCountLabel(materials.length)}
          </p>
        </div>
      </div>

      <MaterialGrid
        materials={materials}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle="В избранном пока пусто"
        emptyDescription="Отмечайте материалы сердечком, чтобы вернуться к ним позже."
        emptyAction={
          <Link to="/" className={buttonClasses('outline', 'md')}>
            <Heart className="size-4" aria-hidden="true" />
            Найти материалы
          </Link>
        }
      />
    </div>
  )
}
