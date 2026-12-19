import { createContext } from 'react'
import type { AuthState, LoginPayload, RegisterPayload, User } from '../types'

export interface AuthContextValue extends AuthState {
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => Promise<void>
  /** Синхронизация профиля после редактирования */
  updateUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
