import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { MaterialGrid } from '../components/materials/MaterialGrid'
import { buttonClasses } from '../components/ui/buttonClasses'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../hooks/useAuth'
import { materialsCountLabel } from '../lib/format'
import { getErrorMessage, materialService } from '../services'
import type { Material } from '../types'

/** Мои материалы (раздел 20 первого плана, раздел 24 второго плана) */
export function MyMaterialsPage() {
  const { user } = useAuth()
  const userId = user?.id ?? 0
  const load = useCallback(() => materialService.listMine(), [])
  const { data, loading, error, reload } = useAsyncData(
    load,
    `my-materials:${userId}`,
    'Не удалось загрузить ваши материалы',
  )
  const materials = data ?? []

  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDelete = async () => {
    if (!materialToDelete) {
      return
    }

    setDeleting(true)
    setDeleteError(null)
    try {
      await materialService.remove(materialToDelete.id)
      setMaterialToDelete(null)
      reload()
    } catch (caught: unknown) {
      setDeleteError(getErrorMessage(caught, 'Не удалось удалить материал'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Мои материалы</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {loading ? 'Загружаем...' : materialsCountLabel(materials.length)}
          </p>
        </div>
        <Link to="/profile/materials/new" className={buttonClasses('primary', 'md')}>
          <Plus className="size-4" aria-hidden="true" />
          Добавить материал
        </Link>
      </div>

      {deleteError ? (
        <p role="alert" className="text-sm text-rose-600">
          {deleteError}
        </p>
      ) : null}

      <MaterialGrid
        materials={materials}
        loading={loading}
        error={error}
        onRetry={reload}
        showOwnerActions
        onDeleteMaterial={setMaterialToDelete}
        emptyTitle="Вы ещё не публиковали материалы"
        emptyDescription="Добавьте первый материал: презентацию, конспект или рабочий лист."
        emptyAction={
          <Link to="/profile/materials/new" className={buttonClasses('primary', 'md')}>
            <Plus className="size-4" aria-hidden="true" />
            Добавить материал
          </Link>
        }
      />

      <ConfirmDialog
        open={materialToDelete !== null}
        title="Удалить материал?"
        description={
          materialToDelete
            ? `«${materialToDelete.title}» и приложенные файлы будут удалены без возможности восстановления.`
            : undefined
        }
        pending={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          setMaterialToDelete(null)
        }}
      />
    </div>
  )
}
