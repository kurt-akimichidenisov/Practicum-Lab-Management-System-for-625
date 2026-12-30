import { ROLE_NAMES } from '@/lib/menus'

export interface RoleOption {
  code: string
  label: string
}

export const ROLE_OPTIONS: RoleOption[] = Object.keys(ROLE_NAMES).map((code) => ({
  code,
  label: ROLE_NAMES[code],
}))
