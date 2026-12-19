import { useContext } from 'react'
import { FavoritesContext } from '../contexts/favoritesContext'
import type { FavoritesController } from '../contexts/favoritesContext'

/** Доступ к избранному внутри компонентов */
export function useFavorites(): FavoritesController {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites должен использоваться внутри FavoritesProvider')
  }
  return context
}
