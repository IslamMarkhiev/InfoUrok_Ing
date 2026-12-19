import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { viewedService } from '../services'
import { ViewedContext } from './viewedContext'
import type { ViewedController } from './viewedContext'

interface ViewedState {
  /** Для какого пользователя загружен список */
  userId: number | null
  ids: number[]
}

/** Стабильная ссылка на пустой список: не сбрасывает мемоизацию на каждом рендере */
const EMPTY_IDS: number[] = []

/**
 * Просмотренные материалы (разделы 11, 35 второго плана).
 * Список id загружается один раз и используется для индикатора «Просмотрено»
 * на карточках материалов.
 */
export function ViewedProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = user?.id ?? null
  const [state, setState] = useState<ViewedState>({ userId: null, ids: [] })

  useEffect(() => {
    if (status !== 'authenticated' || userId === null) {
      return
    }

    let active = true

    viewedService
      .ids()
      .then((ids) => {
        if (active) {
          setState({ userId, ids })
        }
      })
      .catch(() => {
        if (active) {
          setState({ userId, ids: [] })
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
  const idSet = useMemo(() => new Set(ids), [ids])

  const isViewed = useCallback((materialId: number) => idSet.has(materialId), [idSet])

  const markViewed = useCallback(
    (materialId: number) => {
      setState((current) => {
        const currentIds = current.userId === userId ? current.ids : []
        if (currentIds.includes(materialId)) {
          return { userId, ids: currentIds }
        }
        return { userId, ids: [materialId, ...currentIds] }
      })
    },
    [userId],
  )

  const value = useMemo<ViewedController>(
    () => ({
      ids,
      loading: status === 'authenticated' && userId !== null && state.userId !== userId,
      isViewed,
      markViewed,
    }),
    [ids, status, userId, state.userId, isViewed, markViewed],
  )

  return <ViewedContext.Provider value={value}>{children}</ViewedContext.Provider>
}
