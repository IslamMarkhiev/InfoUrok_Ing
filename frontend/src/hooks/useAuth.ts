import { useContext } from 'react'
import { AuthContext } from '../contexts/authContext'
import type { AuthContextValue } from '../contexts/authContext'

/** Доступ к состоянию авторизации внутри компонентов */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider')
  }
  return context
}
