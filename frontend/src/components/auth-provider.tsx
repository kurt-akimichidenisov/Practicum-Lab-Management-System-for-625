import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import api from '@/lib/api'
import { AuthContext, type AuthContextValue } from '@/lib/auth-context'
import {
  clearStoredAuth,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '@/lib/storage'
import type { ApiResult, LoginResponse, UserInfo } from '@/lib/types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [user, setUserState] = useState<UserInfo | null>(() => getStoredUser())
  const [initializing, setInitializing] = useState<boolean>(() =>
    Boolean(getToken() && !getStoredUser()),
  )

  useEffect(() => {
    if (!token) {
      return
    }

    let cancelled = false

    api
      .get<ApiResult<UserInfo>>('/auth/me')
      .then((response) => {
        if (cancelled) return
        setUserState(response.data.data)
        setStoredUser(response.data.data)
      })
      .catch(() => {
        if (cancelled) return
        clearStoredAuth()
        setTokenState(null)
        setUserState(null)
      })
      .finally(() => {
        if (!cancelled) {
          setInitializing(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const login = useCallback(async (username: string, password: string) => {
    const response = await api.post<ApiResult<LoginResponse>>('/auth/login', {
      username,
      password,
    })
    const payload = response.data.data
    setToken(payload.token)
    setStoredUser(payload.user)
    setTokenState(payload.token)
    setUserState(payload.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // 拦截器已提示错误，本地登录状态仍需要清除
    } finally {
      clearStoredAuth()
      setTokenState(null)
      setUserState(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ token, user, initializing, login, logout }),
    [token, user, initializing, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
