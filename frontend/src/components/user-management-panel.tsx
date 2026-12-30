import { useEffect, useState, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import { ROLE_OPTIONS } from '@/lib/roles'
import type {
  ApiResult,
  PageResult,
  SysUser,
  SysUserStatusPayload,
} from '@/lib/types'
import { ResetPasswordDialog } from '@/components/reset-password-dialog'
import { UserFormDialog } from '@/components/user-form-dialog'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const PAGE_SIZE = 10
const EMPTY_FILTER = { keyword: '', roleCode: 'all', status: 'all' }

interface UserQueryState {
  keyword: string
  roleCode: string
  status: string
  page: number
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export function UserManagementPanel() {
  const { user: currentUser } = useAuth()
  const currentUserId = currentUser?.id ?? null
  const actions = currentUser?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')

  const [filterForm, setFilterForm] = useState({ ...EMPTY_FILTER })
  const [query, setQuery] = useState<UserQueryState>({
    keyword: '',
    roleCode: '',
    status: '',
    page: 1,
  })
  const [users, setUsers] = useState<SysUser[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    user: SysUser | null
  } | null>(null)
  const [resetUser, setResetUser] = useState<SysUser | null>(null)
  const [disableUser, setDisableUser] = useState<SysUser | null>(null)
  const [statusLoadingId, setStatusLoadingId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const fetchUsers = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
        }
        if (query.keyword) params.keyword = query.keyword
        if (query.roleCode) params.roleCode = query.roleCode
        if (query.status) params.status = query.status

        const response = await api.get<ApiResult<PageResult<SysUser>>>('/sys/users', {
          params,
        })
        if (cancelled) return
        const pageData = response.data.data
        const totalCount = Number(pageData.total) || 0
        const pages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
        if (query.page > pages) {
          setQuery((prev) => ({ ...prev, page: pages }))
          return
        }
        setUsers(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setUsers([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchUsers()
    return () => {
      cancelled = true
    }
  }, [query, reloadKey])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setQuery((prev) => ({
      ...prev,
      keyword: filterForm.keyword.trim(),
      roleCode: filterForm.roleCode === 'all' ? '' : filterForm.roleCode,
      status: filterForm.status === 'all' ? '' : filterForm.status,
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({ ...EMPTY_FILTER })
    setQuery((prev) => ({
      ...prev,
      keyword: '',
      roleCode: '',
      status: '',
      page: 1,
    }))
  }

  const handlePageChange = (page: number) => {
    setQuery((prev) => ({
      ...prev,
      page: Math.min(Math.max(page, 1), totalPages),
    }))
  }

  const handleFormSaved = (created: boolean) => {
    setFormDialog(null)
    if (created) {
      setQuery((prev) => ({ ...prev, page: 1 }))
    }
    setReloadKey((key) => key + 1)
  }

  const handleResetDone = () => {
    setResetUser(null)
    setReloadKey((key) => key + 1)
  }

  const handleStatusChange = async (target: SysUser, status: 0 | 1) => {
    if (statusLoadingId !== null) return
    setStatusLoadingId(target.id)
    try {
      const payload: SysUserStatusPayload = { status }
      await api.patch<ApiResult<SysUser>>(`/sys/users/${target.id}/status`, payload)
      toast.success(status === 1 ? '启用用户成功' : '停用用户成功')
      setDisableUser(null)
      setReloadKey((key) => key + 1)
    } catch {
      // 后端错误提示已由请求拦截器通过 sonner 显示
    } finally {
      setStatusLoadingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">用户管理</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            管理账号、姓名、部门与角色，可启用、停用账号或重置密码
          </p>
        </div>
        {canAdd ? (
          <Button onClick={() => setFormDialog({ mode: 'create', user: null })}>
            <Plus className="size-4" />
            新增用户
          </Button>
        ) : null}
      </div>

      <Card className="py-0">
        <CardContent className="p-4">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={handleSearch}
            noValidate
          >
            <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
              <Label htmlFor="userKeyword">账号 / 姓名</Label>
              <Input
                id="userKeyword"
                placeholder="账号或姓名关键字"
                value={filterForm.keyword}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, keyword: event.target.value }))
                }
              />
            </div>
            <div className="flex w-40 flex-col gap-1.5">
              <Label htmlFor="filterUserRole">角色</Label>
              <Select
                value={filterForm.roleCode}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, roleCode: value }))
                }
              >
                <SelectTrigger id="filterUserRole" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {ROLE_OPTIONS.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="filterUserStatus">状态</Label>
              <Select
                value={filterForm.status}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger id="filterUserStatus" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="1">启用</SelectItem>
                  <SelectItem value="0">停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button type="submit">
                <Search className="size-4" />
                查询
              </Button>
              <Button type="button" variant="outline" onClick={handleReset}>
                <RotateCcw className="size-4" />
                重置
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
          <CardTitle className="text-base">用户列表</CardTitle>
          <span className="text-sm text-neutral-500">共 {total} 条</span>
        </CardHeader>
        <CardContent className="p-0">
          {error ? (
            <div
              role="alert"
              className="border-b border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              加载失败：{error}
            </div>
          ) : null}
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4">账号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>电话</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="pr-4">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的用户
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const isSelf = user.id === currentUserId
                  const statusUpdating = statusLoadingId === user.id
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="pl-4 font-medium">
                        <span>{user.username}</span>
                        {isSelf ? (
                          <Badge variant="secondary" className="ml-2">
                            当前账号
                          </Badge>
                        ) : null}
                      </TableCell>
                      <TableCell>{user.realName}</TableCell>
                      <TableCell>{user.phone || '-'}</TableCell>
                      <TableCell>{user.department || '-'}</TableCell>
                      <TableCell>{user.roleName || user.roleCode || '-'}</TableCell>
                      <TableCell>
                        {user.status === 1 ? (
                          <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                            启用
                          </Badge>
                        ) : (
                          <Badge variant="destructive">停用</Badge>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-neutral-500">
                        {formatDateTime(user.createdAt)}
                      </TableCell>
                      <TableCell className="pr-4">
                        <div className="flex items-center gap-1">
                          {canEdit ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setFormDialog({ mode: 'edit', user })
                              }
                            >
                              <Pencil className="size-4" />
                              编辑
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setResetUser(user)}
                          >
                            <KeyRound className="size-4" />
                            重置密码
                          </Button>
                          {!isSelf && canEdit ? (
                            user.status === 1 ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                disabled={statusUpdating}
                                onClick={() => setDisableUser(user)}
                              >
                                {statusUpdating ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Power className="size-4" />
                                )}
                                停用
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                                disabled={statusUpdating}
                                onClick={() => {
                                  void handleStatusChange(user, 1)
                                }}
                              >
                                {statusUpdating ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Power className="size-4" />
                                )}
                                启用
                              </Button>
                            )
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <span className="text-sm text-neutral-500">共 {total} 条</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loading || query.page <= 1}
              onClick={() => handlePageChange(query.page - 1)}
            >
              <ChevronLeft className="size-4" />
              上一页
            </Button>
            <span className="min-w-20 text-center text-sm text-neutral-600">
              第 {query.page} / {totalPages} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={loading || query.page >= totalPages}
              onClick={() => handlePageChange(query.page + 1)}
            >
              下一页
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {formDialog ? (
        <UserFormDialog
          mode={formDialog.mode}
          user={formDialog.user}
          onClose={() => setFormDialog(null)}
          onSaved={handleFormSaved}
        />
      ) : null}

      {resetUser ? (
        <ResetPasswordDialog
          user={resetUser}
          currentUserId={currentUserId}
          onClose={() => setResetUser(null)}
          onReset={handleResetDone}
        />
      ) : null}

      {disableUser ? (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open && statusLoadingId === null) {
              setDisableUser(null)
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认停用用户？</AlertDialogTitle>
              <AlertDialogDescription>
                即将停用 {disableUser.username}（{disableUser.realName}）。停用后该账号将无法登录，原有登录令牌会立即失效。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={statusLoadingId !== null}>
                取消
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={statusLoadingId !== null}
                onClick={(event) => {
                  event.preventDefault()
                  void handleStatusChange(disableUser, 0)
                }}
              >
                {statusLoadingId === disableUser.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {statusLoadingId === disableUser.id ? '停用中…' : '确认停用'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </div>
  )
}
