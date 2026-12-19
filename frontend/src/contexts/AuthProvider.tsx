import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authService } from '../services'
import type { AuthState, LoginPayload, RegisterPayload, User } from '../types'
import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'

/**
 * Состояние авторизации (раздел 4, 15 ТЗ).
 * До завершения bootstrap статус `loading`, чтобы шапка не мигала
 * кнопками «Войти / Регистрация» у уже вошедшего пользователя.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null })

  useEffect(() => {
    let active = true

    authService
      .me()
      .then((user) => {
        if (active) {
          setState({ status: user ? 'authenticated' : 'guest', user })
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: 'guest', user: null })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const user = await authService.login(payload)
    setState({ status: 'authenticated', user })
    return user
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const user = await authService.register(payload)
    setState({ status: 'authenticated', user })
    return user
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setState({ status: 'guest', user: null })
  }, [])

  const updateUser = useCallback((user: User) => {
    setState({ status: 'authenticated', user })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, register, logout, updateUser }),
    [state, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
