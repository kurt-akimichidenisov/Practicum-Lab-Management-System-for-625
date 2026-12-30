import type { UserInfo } from '@/lib/types'

const TOKEN_KEY = 'lab_management_token'
const USER_KEY = 'lab_management_user'

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // 忽略本地存储不可用的情况
  }
}

export function getStoredUser(): UserInfo | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const candidate = parsed as Partial<UserInfo>
    if (
      typeof candidate.id !== 'number' ||
      typeof candidate.username !== 'string' ||
      typeof candidate.realName !== 'string' ||
      !Array.isArray(candidate.roles) ||
      !Array.isArray(candidate.menus) ||
      !Array.isArray(candidate.actions)
    ) {
      return null
    }
    return candidate as UserInfo
  } catch {
    return null
  }
}

export function setStoredUser(user: UserInfo) {
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // 忽略本地存储不可用的情况
  }
}

export function clearStoredAuth() {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
  } catch {
    // 忽略本地存储不可用的情况
  }
}
