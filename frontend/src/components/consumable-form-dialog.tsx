import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type { ApiResult, Consumable, ConsumablePayload } from '@/lib/types'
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
import { Textarea } from '@/components/ui/textarea'

interface ConsumableFormState {
  consumableCode: string
  consumableName: string
  specModel: string
  unit: string
  refPrice: string
  minStockThreshold: string
  remark: string
}

function buildEmptyForm(): ConsumableFormState {
  return {
    consumableCode: '',
    consumableName: '',
    specModel: '',
    unit: '',
    refPrice: '',
    minStockThreshold: '10',
    remark: '',
  }
}

function buildForm(consumable: Consumable): ConsumableFormState {
  return {
    consumableCode: consumable.consumableCode,
    consumableName: consumable.consumableName,
    specModel: consumable.specModel ?? '',
    unit: consumable.unit,
    refPrice: String(consumable.refPrice ?? ''),
    minStockThreshold: String(consumable.minStockThreshold ?? 10),
    remark: consumable.remark ?? '',
  }
}

function validateConsumableForm(form: ConsumableFormState): string | null {
  const code = form.consumableCode.trim()
  if (!code) return '耗材编号不能为空'
  if (code.length > 32) return '耗材编号长度不能超过32'
  const name = form.consumableName.trim()
  if (!name) return '耗材名称不能为空'
  if (name.length > 100) return '耗材名称长度不能超过100'
  if (form.specModel.trim().length > 100) return '规格型号长度不能超过100'
  const unit = form.unit.trim()
  if (!unit) return '计量单位不能为空'
  if (unit.length > 20) return '计量单位长度不能超过20'
  const priceText = form.refPrice.trim()
  if (!priceText) return '参考单价不能为空'
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceText)) {
    return '参考单价最多8位整数和2位小数'
  }
  if (Number(priceText) <= 0) return '参考单价必须大于0'
  const thresholdText = form.minStockThreshold.trim()
  if (thresholdText) {
    if (!/^\d+$/.test(thresholdText)) return '预警下限必须是不小于0的整数'
    if (!Number.isSafeInteger(Number(thresholdText))) return '预警下限过大'
  }
  if (form.remark.trim().length > 300) return '备注长度不能超过300'
  return null
}

export function ConsumableFormDialog({
  mode,
  consumable,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  consumable: Consumable | null
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<ConsumableFormState>(() =>
    mode === 'edit' && consumable ? buildForm(consumable) : buildEmptyForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateConsumableForm(form)
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    const thresholdText = form.minStockThreshold.trim()
    const payload: ConsumablePayload = {
      consumable_code: form.consumableCode.trim(),
      consumable_name: form.consumableName.trim(),
      spec_model: form.specModel.trim() || null,
      unit: form.unit.trim(),
      ref_price: Number(form.refPrice.trim()),
      min_stock_threshold: thresholdText ? Number(thresholdText) : 10,
      remark: form.remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        await api.post<ApiResult<Consumable>>('/consumables', payload)
        toast.success('新增耗材成功')
      } else if (consumable) {
        await api.put<ApiResult<Consumable>>(`/consumables/${consumable.id}`, payload)
        toast.success('修改耗材成功')
      }
      onSaved()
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
            <DialogTitle>{mode === 'create' ? '新增耗材' : '编辑耗材'}</DialogTitle>
            <DialogDescription>
              新增耗材的库存固定为 0；库存只能通过入库和领用出库调整。
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="consumable-code">耗材编号 *</Label>
              <Input
                id="consumable-code"
                value={form.consumableCode}
                maxLength={32}
                placeholder="如 CS-0023"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, consumableCode: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consumable-name">耗材名称 *</Label>
              <Input
                id="consumable-name"
                value={form.consumableName}
                maxLength={100}
                placeholder="如 网线水晶头"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, consumableName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consumable-spec">规格型号</Label>
              <Input
                id="consumable-spec"
                value={form.specModel}
                maxLength={100}
                placeholder="选填"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, specModel: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consumable-unit">计量单位 *</Label>
              <Input
                id="consumable-unit"
                value={form.unit}
                maxLength={20}
                placeholder="如 个、包、箱"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, unit: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consumable-ref-price">参考单价（元） *</Label>
              <Input
                id="consumable-ref-price"
                type="number"
                min={0.01}
                step="0.01"
                value={form.refPrice}
                placeholder="大于 0"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, refPrice: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consumable-min-stock">预警下限</Label>
              <Input
                id="consumable-min-stock"
                type="number"
                min={0}
                step="1"
                value={form.minStockThreshold}
                placeholder="默认 10"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    minStockThreshold: event.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="consumable-remark">备注</Label>
            <Textarea
              id="consumable-remark"
              value={form.remark}
              maxLength={300}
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
