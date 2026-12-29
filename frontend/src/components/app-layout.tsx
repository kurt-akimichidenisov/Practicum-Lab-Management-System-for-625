import { useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { ChevronDown, Loader2, LogOut, Menu } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/use-auth'
import { getRoleLabel, MENU_ITEMS, type MenuItem } from '@/lib/menus'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function SidebarContent({
  menuItems,
  onNavigate,
}: {
  menuItems: MenuItem[]
  onNavigate?: () => void
}) {
  return (
    <>
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <span className="flex size-8 items-center justify-center rounded-md bg-neutral-900 text-sm font-semibold text-white">
          实
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">实训室综合管理系统</span>
          <span className="text-[11px] text-neutral-500">管理端</span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {menuItems.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-neutral-400">暂无可访问菜单</p>
        ) : (
          menuItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.code}
                to={item.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </NavLink>
            )
          })
        )}
      </nav>
      <div className="border-t px-4 py-3 text-[11px] text-neutral-400">
        实训室综合管理平台
      </div>
    </>
  )
}

export function AppLayout() {
  const { token, user, initializing, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <Loader2 className="size-6 animate-spin text-neutral-500" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const menuItems = MENU_ITEMS.filter((item) => user.menus.includes(item.code))
  const currentLabel =
    MENU_ITEMS.find(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`),
    )?.label ?? '实训室综合管理系统'
  const roleText =
    user.roles.length > 0
      ? user.roles.map(getRoleLabel).join('、')
      : '未分配角色'
  const displayName = user.realName || user.username

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      toast.success('已退出登录')
      setLogoutOpen(false)
      navigate('/login', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-neutral-50 text-neutral-950">
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="关闭菜单"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r bg-white shadow-xl">
            <SidebarContent
              menuItems={menuItems}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <aside className="hidden w-64 shrink-0 flex-col border-r bg-white md:flex">
        <SidebarContent menuItems={menuItems} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="打开菜单"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
            <span className="text-sm font-medium text-neutral-700">{currentLabel}</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 gap-2 px-2">
                <span className="flex size-7 items-center justify-center rounded-full bg-neutral-900 text-xs font-medium text-white">
                  {displayName.slice(0, 1)}
                </span>
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-sm font-medium">{displayName}</span>
                  <span className="text-xs text-neutral-500">{roleText}</span>
                </span>
                <ChevronDown className="size-4 text-neutral-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{displayName}</span>
                  <span className="text-xs font-normal text-neutral-500">{roleText}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setLogoutOpen(true)}
              >
                <LogOut className="size-4" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8">
            <Outlet />
          </div>
        </main>
      </div>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认退出登录？</AlertDialogTitle>
            <AlertDialogDescription>
              退出后需要重新登录才能继续访问系统。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loggingOut}>取消</AlertDialogCancel>
            <AlertDialogAction
              disabled={loggingOut}
              onClick={(event) => {
                event.preventDefault()
                void handleLogout()
              }}
            >
              {loggingOut ? <Loader2 className="size-4 animate-spin" /> : null}
              退出登录
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
