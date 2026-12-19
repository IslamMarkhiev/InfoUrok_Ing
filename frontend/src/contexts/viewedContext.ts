import { createContext } from 'react'

export interface ViewedController {
  /** id материалов, которые пользователь уже открывал */
  ids: number[]
  loading: boolean
  isViewed: (materialId: number) => boolean
  /** Локальная отметка после POST /api/materials/{id}/view */
  markViewed: (materialId: number) => void
}

export const ViewedContext = createContext<ViewedController | null>(null)
