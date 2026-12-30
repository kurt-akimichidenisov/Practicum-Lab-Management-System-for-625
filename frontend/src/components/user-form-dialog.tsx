import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { ROLE_OPTIONS } from '@/lib/roles'
import type {
  ApiResult,
  SysUser,
  SysUserCreatePayload,
  SysUserUpdatePayload,
} from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface UserFormState {
  username: string
  password: string
  realName: string
  phone: string
  department: string
  roleCode: string
}

function buildEmptyForm(): UserFormState {
  return {
    username: '',
    password: '',
    realName: '',
    phone: '',
    department: '',
    roleCode: '',
  }
}

function buildForm(user: SysUser): UserFormState {
  return {
    username: user.username,
    password: '',
    realName: user.realName,
    phone: user.phone ?? '',
    department: user.department ?? '',
    roleCode: user.roleCode ?? '',
  }
}

function validateUserForm(form: UserFormState, mode: 'create' | 'edit'): string | null {
  if (mode === 'create') {
    const username = form.username.trim()
    if (!username) return '账号不能为空'
    if (username.length < 4 || username.length > 50) return '账号长度必须为4到50位'
    if (!/^[A-Za-z0-9_]+$/.test(username)) return '账号只能包含字母、数字和下划线'
    if (!form.password.trim()) return '密码不能为空'
    if (form.password.length < 6 || form.password.length > 32) {
      return '密码长度必须为6到32位'
    }
  }
  const realName = form.realName.trim()
  if (!realName) return '姓名不能为空'
  if (realName.length > 50) return '姓名长度不能超过50'
  if (form.phone.trim().length > 20) return '联系电话长度不能超过20'
  if (form.department.trim().length > 64) return '所属院系或部门长度不能超过64'
  if (!ROLE_OPTIONS.some((item) => item.code === form.roleCode)) {
    return '请选择有效的角色'
  }
  return null
}

export function UserFormDialog({
  mode,
  user,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  user: SysUser | null
  onClose: () => void
  onSaved: (created: boolean) => void
}) {
  const [form, setForm] = useState<UserFormState>(() =>
    mode === 'edit' && user ? buildForm(user) : buildEmptyForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateUserForm(form, mode)
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        const payload: SysUserCreatePayload = {
          username: form.username.trim(),
          password: form.password,
          realName: form.realName.trim(),
          phone: form.phone.trim() || null,
          department: form.department.trim() || null,
          roleCode: form.roleCode,
        }
        await api.post<ApiResult<SysUser>>('/sys/users', payload)
        toast.success('新增用户成功')
      } else if (user) {
        const payload: SysUserUpdatePayload = {
          realName: form.realName.trim(),
          phone: form.phone.trim() || null,
          department: form.department.trim() || null,
          roleCode: form.roleCode,
        }
        await api.put<ApiResult<SysUser>>(`/sys/users/${user.id}`, payload)
        toast.success('修改用户成功')
      }
      onSaved(mode === 'create')
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose()
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>{mode === 'create' ? '新增用户' : '编辑用户'}</DialogTitle>
            <DialogDescription>
              {mode === 'create'
                ? '新增用户并分配角色，密码会加密保存。'
                : '修改姓名、电话、所属部门与角色；账号和密码不在此处修改。'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="user-username">账号 *</Label>
              <Input
                id="user-username"
                value={form.username}
                maxLength={50}
                placeholder="4到50位字母、数字或下划线"
                autoComplete="off"
                disabled={submitting || mode === 'edit'}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, username: event.target.value }))
                }
              />
            </div>
            {mode === 'create' ? (
              <div className="space-y-2">
                <Label htmlFor="user-password">密码 *</Label>
                <Input
                  id="user-password"
                  type="password"
                  value={form.password}
                  maxLength={32}
                  placeholder="6到32位"
                  autoComplete="new-password"
                  disabled={submitting}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="user-real-name">姓名 *</Label>
              <Input
                id="user-real-name"
                value={form.realName}
                maxLength={50}
                placeholder="请输入姓名"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, realName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-role">角色 *</Label>
              <Select
                value={form.roleCode}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, roleCode: value }))
                }
                disabled={submitting}
              >
                <SelectTrigger id="user-role" className="w-full">
                  <SelectValue placeholder="请选择角色" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-phone">联系电话</Label>
              <Input
                id="user-phone"
                value={form.phone}
                maxLength={20}
                placeholder="选填"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, phone: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-department">所属院系或部门</Label>
              <Input
                id="user-department"
                value={form.department}
                maxLength={64}
                placeholder="选填"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, department: event.target.value }))
                }
              />
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={onClose}
            >
              取消
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {submitting ? '保存中…' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
