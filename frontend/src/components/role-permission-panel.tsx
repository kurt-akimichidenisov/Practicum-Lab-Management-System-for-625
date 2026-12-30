import { useEffect, useState } from 'react'
import { Loader2, Save, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import { getActionLabel, getMenuLabel } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import type {
  ApiResult,
  RolePermissionPayload,
  SysRolePermission,
} from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function isMenuLocked(role: SysRolePermission, code: string): boolean {
  return code === 'dashboard' || (role.roleCode === 'SYS_ADMIN' && code === 'system')
}

function isActionLocked(role: SysRolePermission, code: string): boolean {
  return code === 'view' || (role.roleCode === 'SYS_ADMIN' && code === 'edit')
}

function normalizeRole(role: SysRolePermission): SysRolePermission {
  return {
    ...role,
    menus: role.maxMenus.filter(
      (code) => role.menus.includes(code) || isMenuLocked(role, code),
    ),
    actions: role.maxActions.filter(
      (code) => role.actions.includes(code) || isActionLocked(role, code),
    ),
  }
}

export function RolePermissionPanel() {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canEdit = actions.includes('edit')

  const [roles, setRoles] = useState<SysRolePermission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const fetchRoles = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get<ApiResult<SysRolePermission[]>>('/sys/roles')
        if (cancelled) return
        const list = Array.isArray(response.data.data) ? response.data.data : []
        setRoles(list.map(normalizeRole))
      } catch (err) {
        if (cancelled) return
        setRoles([])
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchRoles()
    return () => {
      cancelled = true
    }
  }, [])

  const handleToggle = (
    roleId: number,
    kind: 'menus' | 'actions',
    code: string,
    checked: boolean,
  ) => {
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== roleId) return role
        const current = role[kind]
        const next = checked
          ? current.includes(code)
            ? current
            : [...current, code]
          : current.filter((item) => item !== code)
        return { ...role, [kind]: next }
      }),
    )
  }

  const handleSave = async (role: SysRolePermission) => {
    if (!canEdit || savingId !== null) return
    setSavingId(role.id)
    try {
      const payload: RolePermissionPayload = {
        menus: role.menus,
        actions: role.actions,
      }
      const response = await api.put<ApiResult<SysRolePermission>>(
        `/sys/roles/${role.id}/permissions`,
        payload,
      )
      const updated = normalizeRole(response.data.data)
      setRoles((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      toast.success(`${role.roleName} 权限已保存`)
    } catch {
      // 后端错误提示已由请求拦截器通过 sonner 显示
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">角色权限</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            只在各角色权限上限内关闭部分菜单和操作；dashboard、view
            以及系统管理员的 system、edit 固定保留。
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-sm text-neutral-500">
          <ShieldCheck className="size-4" />
          共 {roles.length} 个角色
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          加载失败：{error}
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-neutral-500">
          <Loader2 className="size-4 animate-spin" />
          加载中…
        </div>
      ) : roles.length === 0 ? (
        <div className="rounded-md border px-4 py-16 text-center text-sm text-neutral-500">
          暂无角色数据
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          {roles.map((role) => {
            const saving = savingId === role.id
            const editingDisabled = !canEdit || saving
            return (
              <Card key={role.id} className="gap-0 py-0">
                <CardHeader className="border-b px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{role.roleName}</CardTitle>
                      <CardDescription className="mt-1">{role.roleCode}</CardDescription>
                    </div>
                    <Badge variant={role.status === 1 ? 'secondary' : 'destructive'}>
                      {role.status === 1 ? '启用' : '停用'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4">
                  <div>
                    <p className="mb-2 text-sm font-medium">菜单权限</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      {role.maxMenus.map((code) => {
                        const locked = isMenuLocked(role, code)
                        return (
                          <label
                            key={code}
                            title={code}
                            className={cn(
                              'flex items-center gap-2 text-sm',
                              locked ? 'text-neutral-500' : 'text-neutral-700',
                              editingDisabled ? 'opacity-60' : '',
                            )}
                          >
                            <input
                              type="checkbox"
                              className="size-4 accent-neutral-900"
                              checked={locked || role.menus.includes(code)}
                              disabled={locked || editingDisabled}
                              onChange={(event) =>
                                handleToggle(role.id, 'menus', code, event.target.checked)
                              }
                            />
                            {getMenuLabel(code)}
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium">操作权限</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      {role.maxActions.map((code) => {
                        const locked = isActionLocked(role, code)
                        return (
                          <label
                            key={code}
                            title={code}
                            className={cn(
                              'flex items-center gap-2 text-sm',
                              locked ? 'text-neutral-500' : 'text-neutral-700',
                              editingDisabled ? 'opacity-60' : '',
                            )}
                          >
                            <input
                              type="checkbox"
                              className="size-4 accent-neutral-900"
                              checked={locked || role.actions.includes(code)}
                              disabled={locked || editingDisabled}
                              onChange={(event) =>
                                handleToggle(
                                  role.id,
                                  'actions',
                                  code,
                                  event.target.checked,
                                )
                              }
                            />
                            {getActionLabel(code)}
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  {!canEdit ? (
                    <p className="text-xs text-neutral-500">当前账号没有编辑权限，仅可查看。</p>
                  ) : null}

                  <Button
                    type="button"
                    className="w-full"
                    disabled={!canEdit || savingId !== null}
                    onClick={() => void handleSave(role)}
                  >
                    {saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    {saving ? '保存中…' : '保存权限'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
