import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import {
  Boxes,
  ClipboardList,
  Cpu,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
} from "lucide-react"

import { HaloSearchInput } from "@/components/ui/halo-search"
import { TextureButton } from "@/components/ui/texture-button"
import { ROLE_LABEL, useStore } from "@/store"
import type { RoleCode } from "@/data/types"
import { useMemo, useState } from "react"

const NAV: Array<{
  to: string
  label: string
  icon: typeof LayoutDashboard
  roles: RoleCode[]
}> = [
  { to: "/dashboard", label: "首页看板", icon: LayoutDashboard, roles: ["SYS_ADMIN", "LAB_ADMIN", "TEACHER"] },
  { to: "/labs", label: "实训室管理", icon: DoorOpen, roles: ["LAB_ADMIN", "TEACHER"] },
  { to: "/equipment", label: "设备台账", icon: Cpu, roles: ["LAB_ADMIN", "TEACHER"] },
  { to: "/borrows", label: "设备借用", icon: ClipboardList, roles: ["LAB_ADMIN", "TEACHER"] },
  { to: "/assets", label: "固定资产", icon: Boxes, roles: ["LAB_ADMIN"] },
  { to: "/consumables", label: "耗材管理", icon: Package, roles: ["LAB_ADMIN", "TEACHER"] },
  { to: "/settings", label: "系统设置", icon: Settings, roles: ["SYS_ADMIN"] },
]

const TITLES: Record<string, string> = {
  "/dashboard": "首页数据看板",
  "/labs": "实训室管理",
  "/equipment": "设备台账与状态变更",
  "/borrows": "设备借用与归还",
  "/assets": "固定资产与盘点管理",
  "/consumables": "耗材台账与出入库",
  "/settings": "系统设置",
}

export function AppShell() {
  const { session, logout, rooms, equipment, consumables } = useStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const items = NAV.filter((item) => session && item.roles.includes(session.role))

  const hits = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return [
      ...rooms.filter((r) => `${r.room_code}${r.room_name}`.includes(q)).map((r) => ({ to: "/labs", label: `${r.room_code} ${r.room_name}` })),
      ...equipment.filter((e) => `${e.equipment_code}${e.equipment_name}`.includes(q)).map((e) => ({ to: "/equipment", label: `${e.equipment_code} ${e.equipment_name}` })),
      ...consumables.filter((c) => `${c.consumable_code}${c.consumable_name}`.includes(q)).map((c) => ({ to: "/consumables", label: `${c.consumable_code} ${c.consumable_name}` })),
    ].slice(0, 6)
  }, [query, rooms, equipment, consumables])

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background lg:grid-cols-[240px_minmax(0,1fr)]">
      <a className="skip-link" href="#main-heading">
        跳到主要内容
      </a>
      <aside className="border-b border-border bg-sidebar lg:border-r lg:border-b-0">
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="grid size-9 place-items-center rounded-lg bg-foreground text-background" aria-hidden>
            <span className="grid grid-cols-3 gap-0.5">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="size-1 rounded-full bg-background" />
              ))}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold">实训室综合管理系统</p>
            <p className="text-xs text-muted-foreground">625 小组 · Cult UI 原型</p>
          </div>
        </div>
        <nav aria-label="功能菜单" className="px-3 pb-4">
          <p className="px-2 pb-2 text-xs text-muted-foreground">功能菜单</p>
          <ul className="grid gap-1">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm ${
                        isActive ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
                      }`
                    }
                    aria-current={location.pathname === item.to ? "page" : undefined}
                    onClick={() => setQuery("")}
                  >
                    <Icon className="size-4" aria-hidden />
                    {item.label}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="mx-3 mb-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">
          <p>当前学期</p>
          <p className="mt-1 font-medium text-foreground">2026-2027 学年第一学期</p>
          <p className="mt-1">25 本科计科 1 班 · 625 小组</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-3 lg:px-6">
          <p className="text-sm text-muted-foreground">
            {TITLES[location.pathname] ?? "实训室综合管理系统"}
          </p>
          <search className="relative ms-auto w-full max-w-sm">
            <label className="sr-only" htmlFor="global-search">
              搜索实训室、设备、耗材
            </label>
            <HaloSearchInput
              id="global-search"
              value={query}
              placeholder="搜索实训室、设备、耗材…"
              loadingText="正在检索…"
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery("")}
            />
            {hits.length > 0 ? (
              <ul className="absolute z-20 mt-1 w-full rounded-lg border bg-popover p-1 shadow-sm">
                {hits.map((hit) => (
                  <li key={hit.label}>
                    <button
                      type="button"
                      className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                      onClick={() => {
                        navigate(hit.to)
                        setQuery("")
                      }}
                    >
                      {hit.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </search>
          <div className="flex items-center gap-2">
            <div className="min-w-24 text-right text-sm whitespace-nowrap">
              <p className="font-medium">{session?.real_name}</p>
              <p className="text-xs text-muted-foreground">{session ? ROLE_LABEL[session.role] : ""}</p>
            </div>
            <TextureButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                logout()
                navigate("/login")
              }}
            >
              <LogOut className="size-3.5" aria-hidden />
              退出
            </TextureButton>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
