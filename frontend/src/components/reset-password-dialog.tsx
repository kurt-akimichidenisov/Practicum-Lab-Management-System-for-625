import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { clearStoredAuth } from '@/lib/storage'
import type { ApiResult, ChangePasswordPayload, SysUser } from '@/lib/types'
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

export function ResetPasswordDialog({
  user,
  currentUserId,
  onClose,
  onReset,
}: {
  user: SysUser
  currentUserId: number | null
  onClose: () => void
  onReset: () => void
}) {
  const self = user.id === currentUserId
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    if (self && !oldPassword.trim()) {
      const message = '原密码不能为空'
      setError(message)
      toast.error(message)
      return
    }
    if (!newPassword.trim()) {
      const message = '新密码不能为空'
      setError(message)
      toast.error(message)
      return
    }
    if (newPassword.length < 6 || newPassword.length > 20) {
      const message = '新密码长度必须为6~20位'
      setError(message)
      toast.error(message)
      return
    }

    const payload: ChangePasswordPayload = self
      ? { oldPassword, newPassword }
      : { newPassword }

    setSubmitting(true)
    setError('')
    try {
      await api.put<ApiResult<null>>(`/sys/users/${user.id}/password`, payload)
      if (self) {
        toast.success('密码已修改，请重新登录')
        clearStoredAuth()
        window.location.assign('/login')
        return
      }
      toast.success('重置密码成功')
      onReset()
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
      <DialogContent className="sm:max-w-md">
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>{self ? '修改本人密码' : '重置密码'}</DialogTitle>
            <DialogDescription>
              {self
                ? '修改当前登录账号的密码，成功后需要重新登录。'
                : `为 ${user.username}（${user.realName}）重置密码，重置后该用户原来的登录令牌会失效。`}
            </DialogDescription>
          </DialogHeader>

          {self ? (
            <div className="space-y-2">
              <Label htmlFor="reset-old-password">原密码 *</Label>
              <Input
                id="reset-old-password"
                type="password"
                value={oldPassword}
                autoComplete="current-password"
                placeholder="请输入原密码"
                disabled={submitting}
                onChange={(event) => setOldPassword(event.target.value)}
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="reset-new-password">新密码 *</Label>
            <Input
              id="reset-new-password"
              type="password"
              value={newPassword}
              maxLength={20}
              autoComplete="new-password"
              placeholder="6到20位"
              disabled={submitting}
              onChange={(event) => setNewPassword(event.target.value)}
            />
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
              {submitting ? '提交中…' : self ? '修改密码' : '重置密码'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
