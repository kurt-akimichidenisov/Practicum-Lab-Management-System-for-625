import { createContext } from 'react'
import type { UserInfo } from '@/lib/types'

export interface AuthContextValue {
  token: string | null
  user: UserInfo | null
  initializing: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
