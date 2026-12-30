import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import type {
  ApiResult,
  AssetInventory,
  AssetInventoryCreatePayload,
  DictItem,
  FixedAsset,
  FixedAssetPayload,
  FixedAssetStatistics,
  LabRoom,
  PageResult,
} from '@/lib/types'
import {
  DepreciationTipBadge,
  InventoryResultBadge,
} from '@/components/asset-badges'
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

const ASSET_PAGE_SIZE = 10
const INVENTORY_PAGE_SIZE = 10
const ASSET_SEARCH_PAGE_SIZE = 50
const INVENTORY_RESULTS = ['正常', '盘盈', '盘亏', '损毁'] as const

type InventoryResult = (typeof INVENTORY_RESULTS)[number]
type AssetSortField = 'assetCode' | 'purchaseDate' | 'originalValue' | 'createdAt'
type SortOrder = 'asc' | 'desc'
type AssetTab = 'assets' | 'statistics' | 'inventories'

const TAB_ITEMS: { key: AssetTab; label: string }[] = [
  { key: 'assets', label: '资产卡片' },
  { key: 'statistics', label: '统计' },
  { key: 'inventories', label: '盘点记录' },
]

const EMPTY_ASSET_FILTER = {
  keyword: '',
  assetCategory: 'all',
  department: 'all',
  purchaseYear: 'all',
  roomId: 'all',
}

const EMPTY_INVENTORY_FILTER = {
  keyword: '',
  inventoryResult: 'all',
  startDate: '',
  endDate: '',
}

interface AssetQueryState {
  keyword: string
  assetCategory: string
  department: string
  purchaseYear: string
  roomId: string
  page: number
  sortField: AssetSortField
  sortOrder: SortOrder
}

interface InventoryQueryState {
  keyword: string
  inventoryResult: string
  startDate: string
  endDate: string
  page: number
}

interface AssetFormState {
  assetCode: string
  assetName: string
  assetCategory: string
  purchaseDate: string
  department: string
  originalValue: string
  usefulLifeYears: string
  roomId: string
  remark: string
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
}

function formatLocalDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function SortableHead({
  label,
  field,
  sortField,
  sortOrder,
  onSort,
  className,
}: {
  label: string
  field: AssetSortField
  sortField: AssetSortField
  sortOrder: SortOrder
  onSort: (field: AssetSortField) => void
  className?: string
}) {
  const active = sortField === field
  const Icon = active ? (sortOrder === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
  return (
    <TableHead className={className}>
      <button
        type="button"
        className="inline-flex items-center gap-1 font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        onClick={() => onSort(field)}
      >
        {label}
        <Icon
          className={
            active ? 'size-3.5 text-neutral-900' : 'size-3.5 text-neutral-400'
          }
        />
      </button>
    </TableHead>
  )
}

function buildEmptyAssetForm(): AssetFormState {
  return {
    assetCode: '',
    assetName: '',
    assetCategory: '',
    purchaseDate: '',
    department: '',
    originalValue: '',
    usefulLifeYears: '5',
    roomId: 'none',
    remark: '',
  }
}

function buildAssetForm(asset: FixedAsset): AssetFormState {
  return {
    assetCode: asset.assetCode,
    assetName: asset.assetName,
    assetCategory: asset.assetCategory,
    purchaseDate: asset.purchaseDate,
    department: asset.department,
    originalValue: String(asset.originalValue ?? ''),
    usefulLifeYears: String(asset.usefulLifeYears ?? 5),
    roomId: asset.roomId === null ? 'none' : String(asset.roomId),
    remark: asset.remark ?? '',
  }
}

function validateAssetForm(
  form: AssetFormState,
  categories: DictItem[],
  rooms: LabRoom[],
  today: string,
): string | null {
  const code = form.assetCode.trim()
  if (!code) return '资产编号不能为空'
  if (code.length > 32) return '资产编号长度不能超过32'
  const name = form.assetName.trim()
  if (!name) return '资产名称不能为空'
  if (name.length > 100) return '资产名称长度不能超过100'
  if (!form.assetCategory) return '请选择资产类别'
  if (!categories.some((item) => item.dictCode === form.assetCategory)) {
    return '请选择有效的资产类别'
  }
  if (!form.purchaseDate) return '购置日期不能为空'
  if (form.purchaseDate > today) return '购置日期不能晚于今天'
  const department = form.department.trim()
  if (!department) return '使用部门不能为空'
  if (department.length > 64) return '使用部门长度不能超过64'
  const originalText = form.originalValue.trim()
  if (!originalText) return '原值不能为空'
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(originalText)) {
    return '原值最多10位整数和2位小数'
  }
  if (Number(originalText) <= 0) return '原值必须大于0'
  const lifeText = form.usefulLifeYears.trim()
  if (!lifeText) return '预计使用年限不能为空'
  if (!/^\d+$/.test(lifeText) || Number(lifeText) <= 0) {
    return '预计使用年限必须大于0'
  }
  if (form.roomId !== 'none' && !rooms.some((room) => String(room.id) === form.roomId)) {
    return '请选择有效的实训室'
  }
  if (form.remark.trim().length > 300) return '备注长度不能超过300'
  return null
}

function AssetFormDialog({
  mode,
  asset,
  categories,
  rooms,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  asset: FixedAsset | null
  categories: DictItem[]
  rooms: LabRoom[]
  onClose: () => void
  onSaved: (created: boolean) => void
}) {
  const [form, setForm] = useState<AssetFormState>(() =>
    mode === 'edit' && asset ? buildAssetForm(asset) : buildEmptyAssetForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [today] = useState(() => formatLocalDate(new Date()))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateAssetForm(form, categories, rooms, today)
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    const payload: FixedAssetPayload = {
      asset_code: form.assetCode.trim(),
      asset_name: form.assetName.trim(),
      asset_category: form.assetCategory,
      purchase_date: form.purchaseDate,
      department: form.department.trim(),
      original_value: Number(form.originalValue.trim()),
      useful_life_years: Number(form.usefulLifeYears.trim()),
      room_id: form.roomId === 'none' ? null : Number(form.roomId),
      remark: form.remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        await api.post<ApiResult<FixedAsset>>('/fixed-assets', payload)
        toast.success('新增资产成功')
      } else if (asset) {
        await api.put<ApiResult<FixedAsset>>(`/fixed-assets/${asset.id}`, payload)
        toast.success('修改资产成功')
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
            <DialogTitle>{mode === 'create' ? '新增资产' : '编辑资产'}</DialogTitle>
            <DialogDescription>
              购置年份由购置日期自动计算，折旧信息按直线法实时计算。
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="asset-code">资产编号 *</Label>
              <Input
                id="asset-code"
                value={form.assetCode}
                maxLength={32}
                placeholder="如 FA-2026-025"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, assetCode: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-name">资产名称 *</Label>
              <Input
                id="asset-name"
                value={form.assetName}
                maxLength={100}
                placeholder="如 图形工作站"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, assetName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-category">资产类别 *</Label>
              <Select
                value={form.assetCategory}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, assetCategory: value }))
                }
                disabled={submitting || categories.length === 0}
              >
                <SelectTrigger id="asset-category" className="w-full">
                  <SelectValue placeholder="请选择资产类别" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((item) => (
                    <SelectItem key={item.dictCode} value={item.dictCode}>
                      {item.dictName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-department">使用部门 *</Label>
              <Input
                id="asset-department"
                value={form.department}
                maxLength={64}
                placeholder="如 信息工程学院"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, department: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-purchase-date">购置日期 *</Label>
              <Input
                id="asset-purchase-date"
                type="date"
                max={today}
                value={form.purchaseDate}
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, purchaseDate: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-original-value">原值（元） *</Label>
              <Input
                id="asset-original-value"
                type="number"
                min={0.01}
                step="0.01"
                value={form.originalValue}
                placeholder="大于 0"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, originalValue: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-useful-life">预计使用年限（年） *</Label>
              <Input
                id="asset-useful-life"
                type="number"
                min={1}
                step="1"
                value={form.usefulLifeYears}
                placeholder="默认 5"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, usefulLifeYears: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset-room">存放实训室</Label>
              <Select
                value={form.roomId}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, roomId: value }))
                }
                disabled={submitting}
              >
                <SelectTrigger id="asset-room" className="w-full">
                  <SelectValue placeholder="不指定" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">不指定</SelectItem>
                  {rooms.map((room) => (
                    <SelectItem key={room.id} value={String(room.id)}>
                      {room.roomCode} {room.roomName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="asset-remark">备注</Label>
            <Textarea
              id="asset-remark"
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

function DeleteAssetDialog({
  asset,
  onClose,
  onDeleted,
}: {
  asset: FixedAsset
  onClose: () => void
  onDeleted: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    try {
      await api.delete<ApiResult<null>>(`/fixed-assets/${asset.id}`)
      toast.success('删除资产成功')
      onDeleted()
    } catch {
      // 后端错误提示已由请求拦截器通过 sonner 显示
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !deleting) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除资产？</AlertDialogTitle>
          <AlertDialogDescription>
            即将删除资产 {asset.assetCode}（{asset.assetName}）。若资产已有盘点记录将无法删除，删除后不可恢复。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>取消</AlertDialogCancel>
          <AlertDialogAction
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault()
              void handleDelete()
            }}
          >
            {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
            {deleting ? '删除中…' : '删除'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function InventoryCreateDialog({
  presetAsset,
  onClose,
  onCreated,
}: {
  presetAsset: FixedAsset | null
  onClose: () => void
  onCreated: () => void
}) {
  const presetAssetId = presetAsset ? presetAsset.id : null
  const [assetKeywordInput, setAssetKeywordInput] = useState('')
  const [assetKeyword, setAssetKeyword] = useState('')
  const [searchNonce, setSearchNonce] = useState(0)
  const [assetOptions, setAssetOptions] = useState<FixedAsset[]>([])
  const [assetsLoading, setAssetsLoading] = useState(presetAssetId === null)
  const [assetsError, setAssetsError] = useState('')
  const [assetId, setAssetId] = useState(() =>
    presetAsset ? String(presetAsset.id) : '',
  )
  const [inventoryDate, setInventoryDate] = useState(() =>
    formatLocalDate(new Date()),
  )
  const [inventoryResult, setInventoryResult] = useState<string>('正常')
  const [remark, setRemark] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [today] = useState(() => formatLocalDate(new Date()))

  useEffect(() => {
    if (presetAssetId !== null) {
      return
    }
    let cancelled = false
    const fetchAssets = async () => {
      setAssetsLoading(true)
      setAssetsError('')
      try {
        const params: Record<string, string | number> = {
          page: 1,
          size: ASSET_SEARCH_PAGE_SIZE,
        }
        if (assetKeyword) params.keyword = assetKeyword
        const response = await api.get<ApiResult<PageResult<FixedAsset>>>(
          '/fixed-assets',
          { params },
        )
        if (cancelled) return
        const list = Array.isArray(response.data.data.list)
          ? response.data.data.list
          : []
        setAssetOptions(list)
        setAssetId((prev) =>
          list.some((item) => String(item.id) === prev) ? prev : '',
        )
      } catch (err) {
        if (cancelled) return
        setAssetOptions([])
        setAssetId('')
        setAssetsError(err instanceof Error ? err.message : '资产加载失败')
      } finally {
        if (!cancelled) {
          setAssetsLoading(false)
        }
      }
    }
    void fetchAssets()
    return () => {
      cancelled = true
    }
  }, [assetKeyword, searchNonce, presetAssetId])

  const handleAssetSearch = () => {
    if (submitting) return
    setAssetKeyword(assetKeywordInput.trim())
    setSearchNonce((value) => value + 1)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const selectedAsset =
      presetAsset ??
      assetOptions.find((item) => String(item.id) === assetId) ??
      null
    if (!selectedAsset) {
      setError('请选择要盘点的资产')
      toast.error('请选择要盘点的资产')
      return
    }
    if (!inventoryDate) {
      setError('盘点日期不能为空')
      toast.error('盘点日期不能为空')
      return
    }
    if (inventoryDate > today) {
      setError('盘点日期不能晚于今天')
      toast.error('盘点日期不能晚于今天')
      return
    }
    if (!INVENTORY_RESULTS.includes(inventoryResult as InventoryResult)) {
      setError('盘点结果只能是正常、盘盈、盘亏、损毁')
      toast.error('盘点结果只能是正常、盘盈、盘亏、损毁')
      return
    }
    if (remark.trim().length > 300) {
      setError('备注长度不能超过300')
      toast.error('备注长度不能超过300')
      return
    }

    const payload: AssetInventoryCreatePayload = {
      assetId: selectedAsset.id,
      inventoryDate,
      inventoryResult,
      remark: remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      await api.post<ApiResult<AssetInventory>>('/asset-inventories', payload)
      toast.success('登记盘点成功')
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const assetHint = assetsLoading
    ? '正在加载资产…'
    : assetsError
      ? `加载失败：${assetsError}`
      : assetOptions.length === 0
        ? '暂无符合条件的资产'
        : `共 ${assetOptions.length} 条资产${assetOptions.length >= ASSET_SEARCH_PAGE_SIZE ? '（仅显示前 50 条，可通过关键字搜索）' : ''}`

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
            <DialogTitle>登记盘点</DialogTitle>
            <DialogDescription>
              填写盘点日期和盘点结果，盘点人为当前登录人。
            </DialogDescription>
          </DialogHeader>

          {presetAsset ? (
            <div className="space-y-2">
              <Label>盘点资产 *</Label>
              <div className="rounded-md border bg-neutral-50 px-3 py-2 text-sm">
                <span className="font-medium">{presetAsset.assetCode}</span>{' '}
                {presetAsset.assetName}
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="inventory-asset-keyword">搜索资产</Label>
                <div className="flex gap-2">
                  <Input
                    id="inventory-asset-keyword"
                    value={assetKeywordInput}
                    placeholder="资产编号或名称"
                    disabled={submitting || assetsLoading}
                    onChange={(event) => setAssetKeywordInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        handleAssetSearch()
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting || assetsLoading}
                    onClick={handleAssetSearch}
                  >
                    <Search className="size-4" />
                    搜索
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="inventory-asset">盘点资产 *</Label>
                <Select
                  value={assetId}
                  onValueChange={setAssetId}
                  disabled={
                    submitting || assetsLoading || assetOptions.length === 0
                  }
                >
                  <SelectTrigger id="inventory-asset" className="w-full">
                    <SelectValue
                      placeholder={assetsLoading ? '正在加载资产…' : '请选择资产'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {assetOptions.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        {item.assetCode} {item.assetName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-neutral-500">{assetHint}</p>
              </div>
            </>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="inventory-date">盘点日期 *</Label>
              <Input
                id="inventory-date"
                type="date"
                max={today}
                value={inventoryDate}
                disabled={submitting}
                onChange={(event) => setInventoryDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inventory-result">盘点结果 *</Label>
              <Select
                value={inventoryResult}
                onValueChange={setInventoryResult}
                disabled={submitting}
              >
                <SelectTrigger id="inventory-result" className="w-full">
                  <SelectValue placeholder="请选择盘点结果" />
                </SelectTrigger>
                <SelectContent>
                  {INVENTORY_RESULTS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inventory-remark">备注</Label>
            <Textarea
              id="inventory-remark"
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
              {submitting ? '提交中…' : '登记盘点'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function AssetsPage() {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')
  const canDelete = actions.includes('delete')
  const canInventory = actions.includes('inventory')

  const [activeTab, setActiveTab] = useState<AssetTab>('assets')
  const [categories, setCategories] = useState<DictItem[]>([])
  const [rooms, setRooms] = useState<LabRoom[]>([])

  const [stats, setStats] = useState<FixedAssetStatistics | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState('')
  const [statsReloadKey, setStatsReloadKey] = useState(0)

  const [assetFilter, setAssetFilter] = useState({ ...EMPTY_ASSET_FILTER })
  const [assetQuery, setAssetQuery] = useState<AssetQueryState>({
    keyword: '',
    assetCategory: '',
    department: '',
    purchaseYear: '',
    roomId: '',
    page: 1,
    sortField: 'assetCode',
    sortOrder: 'asc',
  })
  const [assets, setAssets] = useState<FixedAsset[]>([])
  const [assetTotal, setAssetTotal] = useState(0)
  const [assetsLoading, setAssetsLoading] = useState(true)
  const [assetsError, setAssetsError] = useState('')
  const [assetsReloadKey, setAssetsReloadKey] = useState(0)

  const [inventoryFilter, setInventoryFilter] = useState({
    ...EMPTY_INVENTORY_FILTER,
  })
  const [inventoryQuery, setInventoryQuery] = useState<InventoryQueryState>({
    keyword: '',
    inventoryResult: '',
    startDate: '',
    endDate: '',
    page: 1,
  })
  const [inventoryRecords, setInventoryRecords] = useState<AssetInventory[]>([])
  const [inventoryTotal, setInventoryTotal] = useState(0)
  const [inventoryLoading, setInventoryLoading] = useState(true)
  const [inventoryError, setInventoryError] = useState('')
  const [inventoryReloadKey, setInventoryReloadKey] = useState(0)

  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    asset: FixedAsset | null
  } | null>(null)
  const [deleteAsset, setDeleteAsset] = useState<FixedAsset | null>(null)
  const [inventoryDialog, setInventoryDialog] = useState<{
    asset: FixedAsset | null
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.get<ApiResult<DictItem[]>>('/sys/dicts', {
        params: { dictType: 'asset_category' },
      }),
      api.get<ApiResult<PageResult<LabRoom>>>('/lab-rooms', {
        params: { page: 1, size: 100 },
      }),
    ])
      .then(([dictResponse, roomResponse]) => {
        if (cancelled) return
        const dictList = Array.isArray(dictResponse.data.data)
          ? dictResponse.data.data
          : []
        setCategories(dictList.filter((item) => item.status === 1))
        const roomData = roomResponse.data.data
        setRooms(Array.isArray(roomData.list) ? roomData.list : [])
      })
      .catch(() => {
        // 错误提示已由请求拦截器处理
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const fetchStatistics = async () => {
      setStatsLoading(true)
      setStatsError('')
      try {
        const response = await api.get<ApiResult<FixedAssetStatistics>>(
          '/fixed-assets/statistics',
        )
        if (cancelled) return
        setStats(response.data.data)
      } catch (err) {
        if (cancelled) return
        setStats(null)
        setStatsError(err instanceof Error ? err.message : '统计数据加载失败')
      } finally {
        if (!cancelled) {
          setStatsLoading(false)
        }
      }
    }
    void fetchStatistics()
    return () => {
      cancelled = true
    }
  }, [statsReloadKey])

  useEffect(() => {
    let cancelled = false
    const fetchAssets = async () => {
      setAssetsLoading(true)
      setAssetsError('')
      try {
        const params: Record<string, string | number> = {
          page: assetQuery.page,
          size: ASSET_PAGE_SIZE,
          sortField: assetQuery.sortField,
          sortOrder: assetQuery.sortOrder,
        }
        if (assetQuery.keyword) params.keyword = assetQuery.keyword
        if (assetQuery.assetCategory) params.assetCategory = assetQuery.assetCategory
        if (assetQuery.department) params.department = assetQuery.department
        if (assetQuery.purchaseYear) params.purchaseYear = assetQuery.purchaseYear
        if (assetQuery.roomId) params.roomId = assetQuery.roomId

        const response = await api.get<ApiResult<PageResult<FixedAsset>>>(
          '/fixed-assets',
          { params },
        )
        if (cancelled) return
        const pageData = response.data.data
        const totalCount = Number(pageData.total) || 0
        const pages = Math.max(1, Math.ceil(totalCount / ASSET_PAGE_SIZE))
        if (assetQuery.page > pages) {
          setAssetQuery((prev) => ({ ...prev, page: pages }))
          return
        }
        setAssets(Array.isArray(pageData.list) ? pageData.list : [])
        setAssetTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setAssets([])
        setAssetTotal(0)
        setAssetsError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setAssetsLoading(false)
        }
      }
    }
    void fetchAssets()
    return () => {
      cancelled = true
    }
  }, [assetQuery, assetsReloadKey])

  useEffect(() => {
    let cancelled = false
    const fetchInventories = async () => {
      setInventoryLoading(true)
      setInventoryError('')
      try {
        const params: Record<string, string | number> = {
          page: inventoryQuery.page,
          size: INVENTORY_PAGE_SIZE,
        }
        if (inventoryQuery.keyword) params.keyword = inventoryQuery.keyword
        if (inventoryQuery.inventoryResult) {
          params.inventoryResult = inventoryQuery.inventoryResult
        }
        if (inventoryQuery.startDate) params.startDate = inventoryQuery.startDate
        if (inventoryQuery.endDate) params.endDate = inventoryQuery.endDate

        const response = await api.get<ApiResult<PageResult<AssetInventory>>>(
          '/asset-inventories',
          { params },
        )
        if (cancelled) return
        const pageData = response.data.data
        const totalCount = Number(pageData.total) || 0
        const pages = Math.max(1, Math.ceil(totalCount / INVENTORY_PAGE_SIZE))
        if (inventoryQuery.page > pages) {
          setInventoryQuery((prev) => ({ ...prev, page: pages }))
          return
        }
        setInventoryRecords(Array.isArray(pageData.list) ? pageData.list : [])
        setInventoryTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setInventoryRecords([])
        setInventoryTotal(0)
        setInventoryError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setInventoryLoading(false)
        }
      }
    }
    void fetchInventories()
    return () => {
      cancelled = true
    }
  }, [inventoryQuery, inventoryReloadKey])

  const assetTotalPages = Math.max(1, Math.ceil(assetTotal / ASSET_PAGE_SIZE))
  const inventoryTotalPages = Math.max(
    1,
    Math.ceil(inventoryTotal / INVENTORY_PAGE_SIZE),
  )

  const handleAssetSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAssetQuery((prev) => ({
      ...prev,
      keyword: assetFilter.keyword.trim(),
      assetCategory:
        assetFilter.assetCategory === 'all' ? '' : assetFilter.assetCategory,
      department: assetFilter.department === 'all' ? '' : assetFilter.department,
      purchaseYear:
        assetFilter.purchaseYear === 'all' ? '' : assetFilter.purchaseYear,
      roomId: assetFilter.roomId === 'all' ? '' : assetFilter.roomId,
      page: 1,
    }))
  }

  const handleAssetReset = () => {
    setAssetFilter({ ...EMPTY_ASSET_FILTER })
    setAssetQuery((prev) => ({
      ...prev,
      keyword: '',
      assetCategory: '',
      department: '',
      purchaseYear: '',
      roomId: '',
      page: 1,
    }))
  }

  const handleAssetSort = (field: AssetSortField) => {
    setAssetQuery((prev) => ({
      ...prev,
      page: 1,
      sortField: field,
      sortOrder: prev.sortField === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }))
  }

  const handleAssetPageChange = (page: number) => {
    setAssetQuery((prev) => ({
      ...prev,
      page: Math.min(Math.max(page, 1), assetTotalPages),
    }))
  }

  const handleAssetSaved = (created: boolean) => {
    setFormDialog(null)
    setAssetsReloadKey((key) => key + 1)
    setStatsReloadKey((key) => key + 1)
    if (created) {
      setAssetQuery((prev) => ({ ...prev, page: 1 }))
    }
  }

  const handleAssetDeleted = () => {
    const shouldGoBack = assets.length === 1 && assetQuery.page > 1
    setDeleteAsset(null)
    if (shouldGoBack) {
      setAssetQuery((prev) => ({ ...prev, page: prev.page - 1 }))
    }
    setAssetsReloadKey((key) => key + 1)
    setStatsReloadKey((key) => key + 1)
  }

  const handleInventorySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInventoryQuery((prev) => ({
      ...prev,
      keyword: inventoryFilter.keyword.trim(),
      inventoryResult:
        inventoryFilter.inventoryResult === 'all'
          ? ''
          : inventoryFilter.inventoryResult,
      startDate: inventoryFilter.startDate,
      endDate: inventoryFilter.endDate,
      page: 1,
    }))
  }

  const handleInventoryReset = () => {
    setInventoryFilter({ ...EMPTY_INVENTORY_FILTER })
    setInventoryQuery((prev) => ({
      ...prev,
      keyword: '',
      inventoryResult: '',
      startDate: '',
      endDate: '',
      page: 1,
    }))
  }

  const handleInventoryPageChange = (page: number) => {
    setInventoryQuery((prev) => ({
      ...prev,
      page: Math.min(Math.max(page, 1), inventoryTotalPages),
    }))
  }

  const handleInventoryCreated = () => {
    setInventoryDialog(null)
    setInventoryQuery((prev) => ({ ...prev, page: 1 }))
    setInventoryReloadKey((key) => key + 1)
  }

  const departments = stats?.byDepartment ?? []
  const years = stats?.byYear ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">固定资产</h1>
        <p className="mt-1 text-sm text-neutral-500">
          管理固定资产卡片，查看折旧提示与统计，登记盘点记录
        </p>
      </div>

      <div
        role="tablist"
        aria-label="固定资产页面标签"
        className="inline-flex rounded-md border bg-neutral-100 p-1"
      >
        {TAB_ITEMS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-900',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'assets' ? (
        <div role="tabpanel" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">共 {assetTotal} 张资产卡片</span>
            {canAdd ? (
              <Button onClick={() => setFormDialog({ mode: 'create', asset: null })}>
                <Plus className="size-4" />
                新增资产
              </Button>
            ) : null}
          </div>

          <Card className="py-0">
            <CardContent className="p-4">
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={handleAssetSearch}
                noValidate
              >
                <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
                  <Label htmlFor="assetKeyword">编号 / 名称</Label>
                  <Input
                    id="assetKeyword"
                    placeholder="资产编号或名称关键字"
                    value={assetFilter.keyword}
                    onChange={(event) =>
                      setAssetFilter((prev) => ({
                        ...prev,
                        keyword: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex w-36 flex-col gap-1.5">
                  <Label htmlFor="filterAssetCategory">类别</Label>
                  <Select
                    value={assetFilter.assetCategory}
                    onValueChange={(value) =>
                      setAssetFilter((prev) => ({
                        ...prev,
                        assetCategory: value,
                      }))
                    }
                  >
                    <SelectTrigger id="filterAssetCategory" className="w-full">
                      <SelectValue placeholder="全部" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      {categories.map((item) => (
                        <SelectItem key={item.dictCode} value={item.dictCode}>
                          {item.dictName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex w-40 flex-col gap-1.5">
                  <Label htmlFor="filterDepartment">使用部门</Label>
                  <Select
                    value={assetFilter.department}
                    onValueChange={(value) =>
                      setAssetFilter((prev) => ({ ...prev, department: value }))
                    }
                  >
                    <SelectTrigger id="filterDepartment" className="w-full">
                      <SelectValue placeholder="全部" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      {departments.map((item) => (
                        <SelectItem key={item.department} value={item.department}>
                          {item.department}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex w-28 flex-col gap-1.5">
                  <Label htmlFor="filterPurchaseYear">购置年份</Label>
                  <Select
                    value={assetFilter.purchaseYear}
                    onValueChange={(value) =>
                      setAssetFilter((prev) => ({ ...prev, purchaseYear: value }))
                    }
                  >
                    <SelectTrigger id="filterPurchaseYear" className="w-full">
                      <SelectValue placeholder="全部" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      {years.map((item) => (
                        <SelectItem
                          key={item.purchaseYear}
                          value={String(item.purchaseYear)}
                        >
                          {item.purchaseYear}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex w-44 flex-col gap-1.5">
                  <Label htmlFor="filterAssetRoom">存放实训室</Label>
                  <Select
                    value={assetFilter.roomId}
                    onValueChange={(value) =>
                      setAssetFilter((prev) => ({ ...prev, roomId: value }))
                    }
                  >
                    <SelectTrigger id="filterAssetRoom" className="w-full">
                      <SelectValue placeholder="全部" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      {rooms.map((room) => (
                        <SelectItem key={room.id} value={String(room.id)}>
                          {room.roomCode} {room.roomName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">
                    <Search className="size-4" />
                    查询
                  </Button>
                  <Button type="button" variant="outline" onClick={handleAssetReset}>
                    <RotateCcw className="size-4" />
                    重置
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">资产列表</CardTitle>
              <span className="text-sm text-neutral-500">共 {assetTotal} 条</span>
            </CardHeader>
            <CardContent className="p-0">
              {assetsError ? (
                <div
                  role="alert"
                  className="border-b border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  加载失败：{assetsError}
                </div>
              ) : null}
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <SortableHead
                      label="资产编号"
                      field="assetCode"
                      sortField={assetQuery.sortField}
                      sortOrder={assetQuery.sortOrder}
                      onSort={handleAssetSort}
                      className="pl-4"
                    />
                    <TableHead>资产名称</TableHead>
                    <TableHead>类别</TableHead>
                    <TableHead>使用部门</TableHead>
                    <SortableHead
                      label="购置日期"
                      field="purchaseDate"
                      sortField={assetQuery.sortField}
                      sortOrder={assetQuery.sortOrder}
                      onSort={handleAssetSort}
                    />
                    <TableHead>购置年份</TableHead>
                    <SortableHead
                      label="原值"
                      field="originalValue"
                      sortField={assetQuery.sortField}
                      sortOrder={assetQuery.sortOrder}
                      onSort={handleAssetSort}
                    />
                    <TableHead>已使用年数</TableHead>
                    <TableHead>剩余价值</TableHead>
                    <TableHead>折旧提示</TableHead>
                    <TableHead>存放实训室</TableHead>
                    <SortableHead
                      label="创建时间"
                      field="createdAt"
                      sortField={assetQuery.sortField}
                      sortOrder={assetQuery.sortOrder}
                      onSort={handleAssetSort}
                    />
                    <TableHead className="pr-4">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assetsLoading ? (
                    <TableRow>
                      <TableCell colSpan={13} className="h-24 text-center">
                        <span className="inline-flex items-center gap-2 text-neutral-500">
                          <Loader2 className="size-4 animate-spin" />
                          加载中…
                        </span>
                      </TableCell>
                    </TableRow>
                  ) : assets.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={13}
                        className="h-24 text-center text-neutral-500"
                      >
                        暂无符合条件的资产
                      </TableCell>
                    </TableRow>
                  ) : (
                    assets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell className="pl-4 font-medium">
                          {asset.assetCode}
                        </TableCell>
                        <TableCell>{asset.assetName}</TableCell>
                        <TableCell>
                          {asset.categoryName || asset.assetCategory}
                        </TableCell>
                        <TableCell>{asset.department}</TableCell>
                        <TableCell>{asset.purchaseDate}</TableCell>
                        <TableCell>{asset.purchaseYear}</TableCell>
                        <TableCell>{formatMoney(asset.originalValue)}</TableCell>
                        <TableCell>{asset.usedYears} 年</TableCell>
                        <TableCell>{formatMoney(asset.remainingValue)}</TableCell>
                        <TableCell>
                          <DepreciationTipBadge tip={asset.depreciationTip} />
                        </TableCell>
                        <TableCell>{asset.roomName || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap text-neutral-500">
                          {formatDateTime(asset.createdAt)}
                        </TableCell>
                        <TableCell className="pr-4">
                          <div className="flex items-center gap-1">
                            <Button asChild variant="ghost" size="sm">
                              <Link to={`/assets/${asset.id}`}>
                                <Eye className="size-4" />
                                查看
                              </Link>
                            </Button>
                            {canInventory ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setInventoryDialog({ asset })}
                              >
                                <Check className="size-4" />
                                盘点
                              </Button>
                            ) : null}
                            {canEdit ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setFormDialog({ mode: 'edit', asset })
                                }
                              >
                                <Pencil className="size-4" />
                                编辑
                              </Button>
                            ) : null}
                            {canDelete ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setDeleteAsset(asset)}
                              >
                                <Trash2 className="size-4" />
                                删除
                              </Button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <span className="text-sm text-neutral-500">共 {assetTotal} 条</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={assetsLoading || assetQuery.page <= 1}
                  onClick={() => handleAssetPageChange(assetQuery.page - 1)}
                >
                  <ChevronLeft className="size-4" />
                  上一页
                </Button>
                <span className="min-w-20 text-center text-sm text-neutral-600">
                  第 {assetQuery.page} / {assetTotalPages} 页
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={assetsLoading || assetQuery.page >= assetTotalPages}
                  onClick={() => handleAssetPageChange(assetQuery.page + 1)}
                >
                  下一页
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {activeTab === 'statistics' ? (
        <div role="tabpanel" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">
              按类别、购置年份和使用部门汇总资产数量与原值
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={statsLoading}
              onClick={() => setStatsReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-4" />
              刷新统计
            </Button>
          </div>

          {statsLoading ? (
            <div className="flex min-h-[30vh] items-center justify-center">
              <span className="inline-flex items-center gap-2 text-neutral-500">
                <Loader2 className="size-5 animate-spin" />
                加载中…
              </span>
            </div>
          ) : statsError ? (
            <Card className="py-0">
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div
                  role="alert"
                  className="w-full max-w-md rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  统计加载失败：{statsError}
                </div>
                <Button
                  variant="outline"
                  onClick={() => setStatsReloadKey((key) => key + 1)}
                >
                  重新加载
                </Button>
              </CardContent>
            </Card>
          ) : stats ? (
            <div className="grid gap-4 xl:grid-cols-3">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b px-4 py-3">
                  <CardTitle className="text-base">按类别统计</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">类别</TableHead>
                        <TableHead className="text-right">数量</TableHead>
                        <TableHead className="pr-4 text-right">原值合计（元）</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.byCategory.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="h-20 text-center text-neutral-500"
                          >
                            暂无统计数据
                          </TableCell>
                        </TableRow>
                      ) : (
                        stats.byCategory.map((item) => (
                          <TableRow key={item.categoryCode}>
                            <TableCell className="pl-4">
                              {item.categoryName}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.count}
                            </TableCell>
                            <TableCell className="pr-4 text-right">
                              {formatMoney(item.originalValueTotal)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b px-4 py-3">
                  <CardTitle className="text-base">按购置年份统计</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">购置年份</TableHead>
                        <TableHead className="text-right">数量</TableHead>
                        <TableHead className="pr-4 text-right">原值合计（元）</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.byYear.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="h-20 text-center text-neutral-500"
                          >
                            暂无统计数据
                          </TableCell>
                        </TableRow>
                      ) : (
                        stats.byYear.map((item) => (
                          <TableRow key={item.purchaseYear}>
                            <TableCell className="pl-4">
                              {item.purchaseYear}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.count}
                            </TableCell>
                            <TableCell className="pr-4 text-right">
                              {formatMoney(item.originalValueTotal)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b px-4 py-3">
                  <CardTitle className="text-base">按使用部门统计</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">使用部门</TableHead>
                        <TableHead className="text-right">数量</TableHead>
                        <TableHead className="pr-4 text-right">原值合计（元）</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.byDepartment.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="h-20 text-center text-neutral-500"
                          >
                            暂无统计数据
                          </TableCell>
                        </TableRow>
                      ) : (
                        stats.byDepartment.map((item) => (
                          <TableRow key={item.department}>
                            <TableCell className="pl-4">
                              {item.department}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.count}
                            </TableCell>
                            <TableCell className="pr-4 text-right">
                              {formatMoney(item.originalValueTotal)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      ) : null}

      {activeTab === 'inventories' ? (
        <div role="tabpanel" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">
              共 {inventoryTotal} 条盘点记录，按盘点日期倒序
            </span>
            {canInventory ? (
              <Button onClick={() => setInventoryDialog({ asset: null })}>
                <Plus className="size-4" />
                登记盘点
              </Button>
            ) : null}
          </div>

          <Card className="py-0">
            <CardContent className="p-4">
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={handleInventorySearch}
                noValidate
              >
                <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
                  <Label htmlFor="inventoryKeyword">资产编号 / 名称</Label>
                  <Input
                    id="inventoryKeyword"
                    placeholder="资产编号或名称关键字"
                    value={inventoryFilter.keyword}
                    onChange={(event) =>
                      setInventoryFilter((prev) => ({
                        ...prev,
                        keyword: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex w-32 flex-col gap-1.5">
                  <Label htmlFor="filterInventoryResult">盘点结果</Label>
                  <Select
                    value={inventoryFilter.inventoryResult}
                    onValueChange={(value) =>
                      setInventoryFilter((prev) => ({
                        ...prev,
                        inventoryResult: value,
                      }))
                    }
                  >
                    <SelectTrigger id="filterInventoryResult" className="w-full">
                      <SelectValue placeholder="全部" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      {INVENTORY_RESULTS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex w-40 flex-col gap-1.5">
                  <Label htmlFor="filterInventoryStart">盘点开始日期</Label>
                  <Input
                    id="filterInventoryStart"
                    type="date"
                    value={inventoryFilter.startDate}
                    onChange={(event) =>
                      setInventoryFilter((prev) => ({
                        ...prev,
                        startDate: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex w-40 flex-col gap-1.5">
                  <Label htmlFor="filterInventoryEnd">盘点结束日期</Label>
                  <Input
                    id="filterInventoryEnd"
                    type="date"
                    value={inventoryFilter.endDate}
                    onChange={(event) =>
                      setInventoryFilter((prev) => ({
                        ...prev,
                        endDate: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">
                    <Search className="size-4" />
                    查询
                  </Button>
                  <Button type="button" variant="outline" onClick={handleInventoryReset}>
                    <RotateCcw className="size-4" />
                    重置
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">盘点记录</CardTitle>
              <span className="text-sm text-neutral-500">共 {inventoryTotal} 条</span>
            </CardHeader>
            <CardContent className="p-0">
              {inventoryError ? (
                <div
                  role="alert"
                  className="border-b border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  加载失败：{inventoryError}
                </div>
              ) : null}
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">盘点单号</TableHead>
                    <TableHead>资产编号</TableHead>
                    <TableHead>资产名称</TableHead>
                    <TableHead>盘点日期</TableHead>
                    <TableHead>盘点结果</TableHead>
                    <TableHead>盘点人</TableHead>
                    <TableHead className="pr-4">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventoryLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <span className="inline-flex items-center gap-2 text-neutral-500">
                          <Loader2 className="size-4 animate-spin" />
                          加载中…
                        </span>
                      </TableCell>
                    </TableRow>
                  ) : inventoryRecords.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="h-24 text-center text-neutral-500"
                      >
                        暂无符合条件的盘点记录
                      </TableCell>
                    </TableRow>
                  ) : (
                    inventoryRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="whitespace-nowrap pl-4 font-medium">
                          {record.inventoryNo}
                        </TableCell>
                        <TableCell>
                          <Link
                            to={`/assets/${record.assetId}`}
                            className="text-neutral-700 underline-offset-2 hover:underline"
                          >
                            {record.assetCode || '-'}
                          </Link>
                        </TableCell>
                        <TableCell>{record.assetName || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap text-neutral-600">
                          {record.inventoryDate}
                        </TableCell>
                        <TableCell>
                          <InventoryResultBadge result={record.inventoryResult} />
                        </TableCell>
                        <TableCell>{record.inspectorName || '-'}</TableCell>
                        <TableCell className="max-w-[260px] whitespace-normal pr-4">
                          {record.remark || '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <span className="text-sm text-neutral-500">共 {inventoryTotal} 条</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={inventoryLoading || inventoryQuery.page <= 1}
                  onClick={() => handleInventoryPageChange(inventoryQuery.page - 1)}
                >
                  <ChevronLeft className="size-4" />
                  上一页
                </Button>
                <span className="min-w-20 text-center text-sm text-neutral-600">
                  第 {inventoryQuery.page} / {inventoryTotalPages} 页
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    inventoryLoading || inventoryQuery.page >= inventoryTotalPages
                  }
                  onClick={() => handleInventoryPageChange(inventoryQuery.page + 1)}
                >
                  下一页
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {formDialog ? (
        <AssetFormDialog
          mode={formDialog.mode}
          asset={formDialog.asset}
          categories={categories}
          rooms={rooms}
          onClose={() => setFormDialog(null)}
          onSaved={handleAssetSaved}
        />
      ) : null}

      {deleteAsset ? (
        <DeleteAssetDialog
          asset={deleteAsset}
          onClose={() => setDeleteAsset(null)}
          onDeleted={handleAssetDeleted}
        />
      ) : null}

      {inventoryDialog ? (
        <InventoryCreateDialog
          key={inventoryDialog.asset ? `asset-${inventoryDialog.asset.id}` : 'free'}
          presetAsset={inventoryDialog.asset}
          onClose={() => setInventoryDialog(null)}
          onCreated={handleInventoryCreated}
        />
      ) : null}
    </div>
  )
}
