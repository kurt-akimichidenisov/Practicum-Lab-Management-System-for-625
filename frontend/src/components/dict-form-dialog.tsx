import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type {
  ApiResult,
  DictItem,
  SysDictCreatePayload,
  SysDictUpdatePayload,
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
import { Textarea } from '@/components/ui/textarea'

interface DictFormState {
  dictType: string
  dictCode: string
  dictName: string
  sortOrder: string
  status: string
  remark: string
}

function buildEmptyForm(): DictFormState {
  return {
    dictType: '',
    dictCode: '',
    dictName: '',
    sortOrder: '0',
    status: '1',
    remark: '',
  }
}

function buildForm(item: DictItem): DictFormState {
  return {
    dictType: item.dictType,
    dictCode: item.dictCode,
    dictName: item.dictName,
    sortOrder: String(item.sortOrder ?? 0),
    status: String(item.status ?? 1),
    remark: item.remark ?? '',
  }
}

function validateDictForm(form: DictFormState, mode: 'create' | 'edit'): string | null {
  if (mode === 'create') {
    const type = form.dictType.trim()
    if (!type) return '字典类型不能为空'
    if (type.length > 50) return '字典类型长度不能超过50'
    if (!/^[a-z_]+$/.test(type)) return '字典类型只能包含小写字母和下划线'
    const code = form.dictCode.trim()
    if (!code) return '字典编码不能为空'
    if (code.length > 50) return '字典编码长度不能超过50'
  }
  const name = form.dictName.trim()
  if (!name) return '字典名称不能为空'
  if (name.length > 100) return '字典名称长度不能超过100'
  const sortText = form.sortOrder.trim()
  if (sortText && (!/^-?\d+$/.test(sortText) || !Number.isSafeInteger(Number(sortText)))) {
    return '排序号必须是整数'
  }
  if (form.status !== '0' && form.status !== '1') return '状态只能是0或1'
  if (form.remark.trim().length > 200) return '备注长度不能超过200'
  return null
}

export function DictFormDialog({
  mode,
  item,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  item: DictItem | null
  onClose: () => void
  onSaved: (created: boolean) => void
}) {
  const [form, setForm] = useState<DictFormState>(() =>
    mode === 'edit' && item ? buildForm(item) : buildEmptyForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateDictForm(form, mode)
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    const sortText = form.sortOrder.trim()
    const sortOrder = sortText ? Number(sortText) : 0
    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        const payload: SysDictCreatePayload = {
          dict_type: form.dictType.trim(),
          dict_code: form.dictCode.trim(),
          dict_name: form.dictName.trim(),
          sort_order: sortOrder,
          status: Number(form.status),
          remark: form.remark.trim() || null,
        }
        await api.post<ApiResult<DictItem>>('/sys/dicts', payload)
        toast.success('新增字典项成功')
      } else if (item) {
        const payload: SysDictUpdatePayload = {
          dict_name: form.dictName.trim(),
          sort_order: sortOrder,
          status: Number(form.status),
          remark: form.remark.trim(),
        }
        await api.put<ApiResult<DictItem>>(`/sys/dicts/${item.id}`, payload)
        toast.success('修改字典项成功')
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>{mode === 'create' ? '新增字典项' : '编辑字典项'}</DialogTitle>
            <DialogDescription>
              {mode === 'create'
                ? '字典类型只能使用小写字母和下划线；同一类型下编码不能重复。'
                : '可修改名称、排序、状态和备注；类型和编码不可修改。'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dict-type">字典类型 *</Label>
              <Input
                id="dict-type"
                value={form.dictType}
                maxLength={50}
                placeholder="如 equipment_category"
                disabled={submitting || mode === 'edit'}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, dictType: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-code">字典编码 *</Label>
              <Input
                id="dict-code"
                value={form.dictCode}
                maxLength={50}
                placeholder="如 EQ_COMPUTER"
                disabled={submitting || mode === 'edit'}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, dictCode: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-name">字典名称 *</Label>
              <Input
                id="dict-name"
                value={form.dictName}
                maxLength={100}
                placeholder="请输入显示名称"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, dictName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-sort-order">排序号</Label>
              <Input
                id="dict-sort-order"
                type="number"
                step={1}
                value={form.sortOrder}
                placeholder="默认 0"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, sortOrder: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-status">状态</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, status: value }))
                }
                disabled={submitting}
              >
                <SelectTrigger id="dict-status" className="w-full">
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">启用</SelectItem>
                  <SelectItem value="0">停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dict-remark">备注</Label>
            <Textarea
              id="dict-remark"
              value={form.remark}
              maxLength={200}
              rows={2}
              placeholder="选填"
              disabled={submitting}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, remark: event.target.value }))
              }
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
              {submitting ? '保存中…' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
