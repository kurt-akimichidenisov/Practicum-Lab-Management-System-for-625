import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  Boxes,
  DoorOpen,
  LayoutDashboard,
  Monitor,
  Package,
  Settings,
} from 'lucide-react'

export interface MenuItem {
  code: string
  label: string
  path: string
  icon: LucideIcon
}

export const MENU_ITEMS: MenuItem[] = [
  { code: 'dashboard', label: '首页看板', path: '/dashboard', icon: LayoutDashboard },
  { code: 'room', label: '实训室管理', path: '/rooms', icon: DoorOpen },
  { code: 'equipment', label: '设备台账', path: '/equipment', icon: Monitor },
  { code: 'borrow', label: '借用归还', path: '/borrow', icon: ArrowLeftRight },
  { code: 'asset', label: '固定资产', path: '/assets', icon: Package },
  { code: 'consumable', label: '耗材管理', path: '/consumables', icon: Boxes },
  { code: 'system', label: '系统设置', path: '/system', icon: Settings },
]

export const ROLE_NAMES: Record<string, string> = {
  SYS_ADMIN: '系统管理员',
  LAB_ADMIN: '实训室管理员',
  TEACHER: '任课教师',
}

export function getRoleLabel(roleCode: string): string {
  return ROLE_NAMES[roleCode] ?? roleCode
}

export function getFirstAccessiblePath(menus: string[]): string {
  const first = MENU_ITEMS.find((item) => menus.includes(item.code))
  return first ? first.path : '/403'
}
