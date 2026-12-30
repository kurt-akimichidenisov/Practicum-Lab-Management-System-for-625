import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type {
  ApiResult,
  Consumable,
  ConsumableStockInPayload,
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

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
}

export function ConsumableStockInDialog({
  consumable,
  onClose,
  onSuccess,
}: {
  consumable: Consumable
  onClose: () => void
  onSuccess: () => void
}) {
  const [quantity, setQuantity] = useState('')
  const [unitPrice, setUnitPrice] = useState('')
  const [remark, setRemark] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const quantityText = quantity.trim()
    if (!quantityText || !/^\d+$/.test(quantityText)) {
      setError('入库数量必须是1到100000之间的整数')
      toast.error('入库数量必须是1到100000之间的整数')
      return
    }
    const quantityValue = Number(quantityText)
    if (quantityValue < 1 || quantityValue > 100000) {
      setError('入库数量必须在1到100000之间')
      toast.error('入库数量必须在1到100000之间')
      return
    }
    const priceText = unitPrice.trim()
    if (priceText) {
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceText)) {
        setError('入库单价最多8位整数和2位小数')
        toast.error('入库单价最多8位整数和2位小数')
        return
      }
      if (Number(priceText) <= 0) {
        setError('入库单价必须大于0')
        toast.error('入库单价必须大于0')
        return
      }
    }
    if (remark.trim().length > 300) {
      setError('备注长度不能超过300')
      toast.error('备注长度不能超过300')
      return
    }

    const payload: ConsumableStockInPayload = {
      consumableId: consumable.id,
      quantity: quantityValue,
      unitPrice: priceText ? Number(priceText) : null,
      remark: remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      await api.post<ApiResult<ConsumableStockRecord>>('/consumables/stock-in', payload)
      toast.success('入库成功')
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
            <DialogTitle>耗材入库</DialogTitle>
            <DialogDescription>
              入库金额由后端按数量 × 单价计算；不填单价时使用参考单价。
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-md border bg-neutral-50 px-3 py-2 text-sm">
            <div className="font-medium">
              {consumable.consumableCode} {consumable.consumableName}
            </div>
            <div className="mt-1 text-neutral-500">
              当前库存 {consumable.currentStock} {consumable.unit}，参考单价{' '}
              {formatMoney(consumable.refPrice)} 元
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="stock-in-quantity">入库数量 *</Label>
              <Input
                id="stock-in-quantity"
                type="number"
                min={1}
                max={100000}
                step="1"
                value={quantity}
                placeholder="1 - 100000"
                disabled={submitting}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock-in-price">入库单价（元）</Label>
              <Input
                id="stock-in-price"
                type="number"
                min={0.01}
                step="0.01"
                value={unitPrice}
                placeholder={`默认 ${formatMoney(consumable.refPrice)}`}
                disabled={submitting}
                onChange={(event) => setUnitPrice(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock-in-remark">备注</Label>
            <Textarea
              id="stock-in-remark"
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
              {submitting ? '提交中…' : '确认入库'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
