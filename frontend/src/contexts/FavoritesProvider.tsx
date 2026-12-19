import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { favoriteService, getErrorMessage } from '../services'
import { FavoritesContext } from './favoritesContext'
import type { FavoritesController } from './favoritesContext'

interface FavoritesState {
  /** Для какого пользователя загружен список */
  userId: number | null
  ids: number[]
  error: string | null
}

/** Стабильная ссылка на пустой список: не сбрасывает мемоизацию на каждом рендере */
const EMPTY_IDS: number[] = []

/**
 * Избранное пользователя (раздел 19 ТЗ).
 * Общий контекст: сердечко на карточке и на странице материала
 * всегда показывают одно и то же состояние. Для гостя список пустой.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = user?.id ?? null
  const [state, setState] = useState<FavoritesState>({ userId: null, ids: [], error: null })

  useEffect(() => {
    if (status !== 'authenticated' || userId === null) {
      return
    }

    let active = true

    favoriteService
      .ids()
      .then((ids) => {
        if (active) {
          setState({ userId, ids, error: null })
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setState({
            userId,
            ids: [],
            error: getErrorMessage(caught, 'Не удалось загрузить избранное'),
          })
        }
      })

    return () => {
      active = false
    }
  }, [status, userId])

  // После выхода из аккаунта список автоматически становится пустым
  const ids = useMemo(
    () => (state.userId === userId ? state.ids : EMPTY_IDS),
    [state.userId, state.ids, userId],
  )
  const error = state.userId === userId ? state.error : null
  const loading = status === 'authenticated' && userId !== null && state.userId !== userId

  const idSet = useMemo(() => new Set(ids), [ids])

  const isFavorite = useCallback((materialId: number) => idSet.has(materialId), [idSet])

  const toggle = useCallback(
    async (materialId: number) => {
      const nextState = !idSet.has(materialId)
      await favoriteService.setFavorite(materialId, nextState)

      setState((current) => {
        const currentIds = current.userId === userId ? current.ids : []
        const nextIds = nextState
          ? [materialId, ...currentIds.filter((id) => id !== materialId)]
          : currentIds.filter((id) => id !== materialId)
        return { userId, ids: nextIds, error: null }
      })

      return nextState
    },
    [idSet, userId],
  )

  const value = useMemo<FavoritesController>(
    () => ({ ids, loading, error, isFavorite, toggle }),
    [ids, loading, error, isFavorite, toggle],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
