import { useContext } from 'react'
import { ViewedContext } from '../contexts/viewedContext'
import type { ViewedController } from '../contexts/viewedContext'

/** Доступ к списку просмотренных материалов внутри компонентов */
export function useViewed(): ViewedController {
  const context = useContext(ViewedContext)
  if (!context) {
    throw new Error('useViewed должен использоваться внутри ViewedProvider')
  }
  return context
}
