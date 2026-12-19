import { createContext } from 'react'

export interface FavoritesController {
  ids: number[]
  loading: boolean
  error: string | null
  isFavorite: (materialId: number) => boolean
  /** Возвращает новое состояние: true — материал в избранном */
  toggle: (materialId: number) => Promise<boolean>
}

export const FavoritesContext = createContext<FavoritesController | null>(null)
