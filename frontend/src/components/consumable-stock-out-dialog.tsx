import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type {
  ApiResult,
  Consumable,
  ConsumableStockOutPayload,
  ConsumableStockRecord,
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
import { Textarea } from '@/components/ui/textarea'

export function ConsumableStockOutDialog({
  consumable,
  onClose,
  onSuccess,
}: {
  consumable: Consumable
  onClose: () => void
  onSuccess: () => void
}) {
  const [quantity, setQuantity] = useState('')
  const [recipientUsername, setRecipientUsername] = useState('')
  const [remark, setRemark] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const quantityText = quantity.trim()
    if (!quantityText || !/^\d+$/.test(quantityText)) {
      setError('出库数量必须是1到100000之间的整数')
      toast.error('出库数量必须是1到100000之间的整数')
      return
    }
    const quantityValue = Number(quantityText)
    if (quantityValue < 1 || quantityValue > 100000) {
      setError('出库数量必须在1到100000之间')
      toast.error('出库数量必须在1到100000之间')
      return
    }
    if (quantityValue > consumable.currentStock) {
      setError('出库数量不能超过当前库存')
      toast.error('出库数量不能超过当前库存')
      return
    }
    if (recipientUsername.trim().length > 50) {
      setError('领用人账号长度不能超过50')
      toast.error('领用人账号长度不能超过50')
      return
    }
    if (remark.trim().length > 300) {
      setError('备注长度不能超过300')
      toast.error('备注长度不能超过300')
      return
    }

    const payload: ConsumableStockOutPayload = {
      consumableId: consumable.id,
      quantity: quantityValue,
      remark: remark.trim() || null,
    }
    if (recipientUsername.trim()) {
      payload.recipientUsername = recipientUsername.trim()
    }

    setSubmitting(true)
    setError('')
    try {
      await api.post<ApiResult<ConsumableStockRecord>>('/consumables/stock-out', payload)
      toast.success('出库成功')
      onSuccess()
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>耗材领用出库</DialogTitle>
            <DialogDescription>
              出库金额按参考单价计算；出库数量不能超过当前库存。
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-md border bg-neutral-50 px-3 py-2 text-sm">
            <div className="font-medium">
              {consumable.consumableCode} {consumable.consumableName}
            </div>
            <div className="mt-1 text-neutral-500">
              当前库存{' '}
              <span className="font-semibold text-neutral-900">
                {consumable.currentStock}
              </span>{' '}
              {consumable.unit}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="stock-out-quantity">出库数量 *</Label>
              <Input
                id="stock-out-quantity"
                type="number"
                min={1}
                max={Math.max(consumable.currentStock, 1)}
                step="1"
                value={quantity}
                placeholder={`最多 ${consumable.currentStock}`}
                disabled={submitting}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock-out-recipient">领用人账号</Label>
              <Input
                id="stock-out-recipient"
                value={recipientUsername}
                maxLength={50}
                placeholder="不填则使用当前登录账号"
                disabled={submitting}
                onChange={(event) => setRecipientUsername(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock-out-remark">备注</Label>
            <Textarea
              id="stock-out-remark"
              value={remark}
              maxLength={300}
              rows={2}
              placeholder="选填"
              disabled={submitting}
              onChange={(event) => setRemark(event.target.value)}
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
              {submitting ? '提交中…' : '确认出库'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
