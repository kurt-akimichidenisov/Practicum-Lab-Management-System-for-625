import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import type {
  ApiResult,
  DictItem,
  Equipment,
  EquipmentCreatePayload,
  EquipmentUpdatePayload,
  LabRoom,
  PageResult,
} from '@/lib/types'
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

const PAGE_SIZE = 10
const STATUS_OPTIONS = ['在用', '闲置', '维修', '报废'] as const
type EquipmentStatus = (typeof STATUS_OPTIONS)[number]

type SortField = 'equipmentCode' | 'purchaseDate' | 'unitPrice' | 'createdAt'
type SortOrder = 'asc' | 'desc'

const EMPTY_FILTER_FORM = {
  keyword: '',
  categoryCode: 'all',
  roomId: 'all',
  status: 'all',
}

interface QueryState {
  keyword: string
  categoryCode: string
  roomId: string
  status: string
  page: number
  sortField: SortField | ''
  sortOrder: SortOrder
}

const EMPTY_QUERY: QueryState = {
  keyword: '',
  categoryCode: '',
  roomId: '',
  status: '',
  page: 1,
  sortField: '',
  sortOrder: 'asc',
}

interface EquipmentFormState {
  equipmentCode: string
  equipmentName: string
  categoryCode: string
  modelSpec: string
  roomId: string
  unitPrice: string
  purchaseDate: string
  remark: string
}

function buildEmptyForm(): EquipmentFormState {
  return {
    equipmentCode: '',
    equipmentName: '',
    categoryCode: '',
    modelSpec: '',
    roomId: '',
    unitPrice: '0.00',
    purchaseDate: '',
    remark: '',
  }
}

function buildForm(equipment: Equipment): EquipmentFormState {
  return {
    equipmentCode: equipment.equipmentCode,
    equipmentName: equipment.equipmentName,
    categoryCode: equipment.categoryCode,
    modelSpec: equipment.modelSpec ?? '',
    roomId: String(equipment.roomId),
    unitPrice: String(equipment.unitPrice ?? 0),
    purchaseDate: equipment.purchaseDate ?? '',
    remark: equipment.remark ?? '',
  }
}

function validateEquipmentForm(
  form: EquipmentFormState,
  categories: DictItem[],
  rooms: LabRoom[],
): string | null {
  const code = form.equipmentCode.trim()
  const name = form.equipmentName.trim()
  if (!code) return '设备编号不能为空'
  if (code.length > 32) return '设备编号长度不能超过32'
  if (!name) return '设备名称不能为空'
  if (name.length > 100) return '设备名称长度不能超过100'
  if (!form.categoryCode) return '请选择设备类别'
  if (!categories.some((item) => item.dictCode === form.categoryCode)) {
    return '请选择有效的设备类别'
  }
  if (!form.roomId) return '请选择所属实训室'
  if (!rooms.some((room) => String(room.id) === form.roomId)) {
    return '请选择有效的实训室'
  }
  if (form.modelSpec.trim().length > 100) return '规格型号长度不能超过100'
  const priceText = form.unitPrice.trim()
  if (priceText) {
    const price = Number(priceText)
    if (!Number.isFinite(price) || price < 0) return '单价不能小于0'
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceText)) {
      return '单价格式不正确，最多8位整数和2位小数'
    }
  }
  if (form.remark.trim().length > 300) return '备注长度不能超过300'
  return null
}

function statusBadgeVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === '在用') return 'default'
  if (status === '闲置') return 'secondary'
  return 'outline'
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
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
  field: SortField
  sortField: SortField | ''
  sortOrder: SortOrder
  onSort: (field: SortField) => void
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

function EquipmentFormDialog({
  mode,
  equipment,
  categories,
  rooms,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  equipment: Equipment | null
  categories: DictItem[]
  rooms: LabRoom[]
  onClose: () => void
  onSaved: (created: boolean) => void
}) {
  const [form, setForm] = useState<EquipmentFormState>(() =>
    mode === 'edit' && equipment ? buildForm(equipment) : buildEmptyForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateEquipmentForm(form, categories, rooms)
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    const payload: EquipmentCreatePayload = {
      equipment_code: form.equipmentCode.trim(),
      equipment_name: form.equipmentName.trim(),
      category_code: form.categoryCode,
      model_spec: form.modelSpec.trim() || null,
      room_id: Number(form.roomId),
      unit_price: Number(form.unitPrice.trim() || '0'),
      purchase_date: form.purchaseDate.trim() || null,
      remark: form.remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        await api.post<ApiResult<Equipment>>('/equipments', payload)
        toast.success('新增设备成功')
      } else if (equipment) {
        const updatePayload: EquipmentUpdatePayload = payload
        await api.put<ApiResult<Equipment>>(`/equipments/${equipment.id}`, updatePayload)
        toast.success('修改设备成功')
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
            <DialogTitle>{mode === 'create' ? '新增设备' : '编辑设备'}</DialogTitle>
            <DialogDescription>
              {mode === 'create'
                ? '填写设备基本信息，新增后设备状态固定为闲置。'
                : '修改设备基本信息，状态请使用“改状态”操作调整。'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="equipment-code">设备编号 *</Label>
              <Input
                id="equipment-code"
                value={form.equipmentCode}
                maxLength={32}
                placeholder="如 EQ-0101"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, equipmentCode: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="equipment-name">设备名称 *</Label>
              <Input
                id="equipment-name"
                value={form.equipmentName}
                maxLength={100}
                placeholder="如 台式计算机"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, equipmentName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="equipment-category">设备类别 *</Label>
              <Select
                value={form.categoryCode}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, categoryCode: value }))
                }
                disabled={submitting || categories.length === 0}
              >
                <SelectTrigger id="equipment-category" className="w-full">
                  <SelectValue placeholder="请选择设备类别" />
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
              <Label htmlFor="equipment-room">所属实训室 *</Label>
              <Select
                value={form.roomId}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, roomId: value }))
                }
                disabled={submitting || rooms.length === 0}
              >
                <SelectTrigger id="equipment-room" className="w-full">
                  <SelectValue placeholder="请选择所属实训室" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((room) => (
                    <SelectItem key={room.id} value={String(room.id)}>
                      {room.roomCode} {room.roomName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="equipment-model">规格型号</Label>
              <Input
                id="equipment-model"
                value={form.modelSpec}
                maxLength={100}
                placeholder="选填"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, modelSpec: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="equipment-price">单价（元）</Label>
              <Input
                id="equipment-price"
                type="number"
                min={0}
                step="0.01"
                value={form.unitPrice}
                placeholder="不小于 0"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, unitPrice: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="equipment-purchase-date">购置日期</Label>
              <Input
                id="equipment-purchase-date"
                type="date"
                value={form.purchaseDate}
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, purchaseDate: event.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment-remark">备注</Label>
            <Textarea
              id="equipment-remark"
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

function EquipmentStatusDialog({
  equipment,
  onClose,
  onSaved,
}: {
  equipment: Equipment
  onClose: () => void
  onSaved: () => void
}) {
  const [status, setStatus] = useState(equipment.status)
  const [changeReason, setChangeReason] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    if (!STATUS_OPTIONS.includes(status as EquipmentStatus)) {
      const message = '状态只能是在用、闲置、维修、报废'
      setError(message)
      toast.error(message)
      return
    }
    const reason = changeReason.trim()
    if (!reason) {
      const message = '变更原因不能为空'
      setError(message)
      toast.error(message)
      return
    }
    if (reason.length > 300) {
      const message = '变更原因长度不能超过300'
      setError(message)
      toast.error(message)
      return
    }
    if (status === equipment.status) {
      const message = '设备状态未发生变化'
      setError(message)
      toast.error(message)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await api.patch<ApiResult<Equipment>>(`/equipments/${equipment.id}/status`, {
        status,
        change_reason: reason,
      })
      toast.success('状态修改成功')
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
      <DialogContent className="sm:max-w-md">
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>修改设备状态</DialogTitle>
            <DialogDescription>
              设备 {equipment.equipmentCode}（{equipment.equipmentName}）当前状态：
              {equipment.status}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="equipment-status-select">新状态</Label>
            <Select value={status} onValueChange={setStatus} disabled={submitting}>
              <SelectTrigger id="equipment-status-select" className="w-full">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="equipment-status-reason">变更原因 *</Label>
            <Textarea
              id="equipment-status-reason"
              value={changeReason}
              maxLength={300}
              rows={3}
              placeholder="请填写状态变更原因"
              disabled={submitting}
              onChange={(event) => setChangeReason(event.target.value)}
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

function DeleteEquipmentDialog({
  equipment,
  onClose,
  onDeleted,
}: {
  equipment: Equipment
  onClose: () => void
  onDeleted: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    try {
      await api.delete<ApiResult<null>>(`/equipments/${equipment.id}`)
      toast.success('删除设备成功')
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
          <AlertDialogTitle>确认删除设备？</AlertDialogTitle>
          <AlertDialogDescription>
            即将删除设备 {equipment.equipmentCode}（{equipment.equipmentName}）。若设备已有借用或状态记录将无法删除，删除后不可恢复。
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

export function EquipmentsPage() {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')
  const canDelete = actions.includes('delete')

  const [filterForm, setFilterForm] = useState({ ...EMPTY_FILTER_FORM })
  const [query, setQuery] = useState<QueryState>({ ...EMPTY_QUERY })
  const [reloadKey, setReloadKey] = useState(0)
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categories, setCategories] = useState<DictItem[]>([])
  const [rooms, setRooms] = useState<LabRoom[]>([])

  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    equipment: Equipment | null
  } | null>(null)
  const [statusEquipment, setStatusEquipment] = useState<Equipment | null>(null)
  const [deleteEquipment, setDeleteEquipment] = useState<Equipment | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.get<ApiResult<DictItem[]>>('/sys/dicts', {
        params: { dictType: 'equipment_category' },
      }),
      api.get<ApiResult<PageResult<LabRoom>>>('/lab-rooms', {
        params: { page: 1, size: 100 },
      }),
    ])
      .then(([dictResponse, roomResponse]) => {
        if (cancelled) return
        const dictList = Array.isArray(dictResponse.data.data) ? dictResponse.data.data : []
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

    const fetchEquipments = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
        }
        if (query.keyword) params.keyword = query.keyword
        if (query.categoryCode) params.categoryCode = query.categoryCode
        if (query.roomId) params.roomId = query.roomId
        if (query.status) params.status = query.status
        if (query.sortField) {
          params.sortField = query.sortField
          params.sortOrder = query.sortOrder
        }

        const response = await api.get<ApiResult<PageResult<Equipment>>>('/equipments', {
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
        setEquipments(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setEquipments([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchEquipments()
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
      categoryCode: filterForm.categoryCode === 'all' ? '' : filterForm.categoryCode,
      roomId: filterForm.roomId === 'all' ? '' : filterForm.roomId,
      status: filterForm.status === 'all' ? '' : filterForm.status,
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({ ...EMPTY_FILTER_FORM })
    setQuery((prev) => ({
      ...EMPTY_QUERY,
      sortField: prev.sortField,
      sortOrder: prev.sortOrder,
    }))
  }

  const handleSort = (field: SortField) => {
    setQuery((prev) => ({
      ...prev,
      page: 1,
      sortField: field,
      sortOrder: prev.sortField === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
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
    setReloadKey((key) => key + 1)
    if (created) {
      setQuery((prev) => ({ ...prev, page: 1 }))
    }
  }

  const handleDeleted = () => {
    const shouldGoBack = equipments.length === 1 && query.page > 1
    setDeleteEquipment(null)
    if (shouldGoBack) {
      setQuery((prev) => ({ ...prev, page: prev.page - 1 }))
    }
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">设备台账</h1>
          <p className="mt-1 text-sm text-neutral-500">查询设备信息与状态，管理设备台账</p>
        </div>
        {canAdd ? (
          <Button onClick={() => setFormDialog({ mode: 'create', equipment: null })}>
            <Plus className="size-4" />
            新增设备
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
            <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
              <Label htmlFor="equipmentKeyword">编号 / 名称</Label>
              <Input
                id="equipmentKeyword"
                placeholder="设备编号或名称关键字"
                value={filterForm.keyword}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, keyword: event.target.value }))
                }
              />
            </div>
            <div className="flex w-36 flex-col gap-1.5">
              <Label htmlFor="filterCategory">类别</Label>
              <Select
                value={filterForm.categoryCode}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, categoryCode: value }))
                }
              >
                <SelectTrigger id="filterCategory" className="w-full">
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
            <div className="flex w-44 flex-col gap-1.5">
              <Label htmlFor="filterRoom">实训室</Label>
              <Select
                value={filterForm.roomId}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, roomId: value }))
                }
              >
                <SelectTrigger id="filterRoom" className="w-full">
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
            <div className="flex w-28 flex-col gap-1.5">
              <Label htmlFor="filterStatus">状态</Label>
              <Select
                value={filterForm.status}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger id="filterStatus" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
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
          <CardTitle className="text-base">设备列表</CardTitle>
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
                <SortableHead
                  label="编号"
                  field="equipmentCode"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                  className="pl-4"
                />
                <TableHead>名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>规格型号</TableHead>
                <TableHead>实训室</TableHead>
                <TableHead>状态</TableHead>
                <SortableHead
                  label="单价"
                  field="unitPrice"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="购置日期"
                  field="purchaseDate"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="创建时间"
                  field="createdAt"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <TableHead className="pr-4">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : equipments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的设备
                  </TableCell>
                </TableRow>
              ) : (
                equipments.map((equipment) => (
                  <TableRow key={equipment.id}>
                    <TableCell className="pl-4 font-medium">
                      {equipment.equipmentCode}
                    </TableCell>
                    <TableCell>{equipment.equipmentName}</TableCell>
                    <TableCell>
                      {equipment.categoryName || equipment.categoryCode}
                    </TableCell>
                    <TableCell className="max-w-[160px] truncate">
                      {equipment.modelSpec || '-'}
                    </TableCell>
                    <TableCell>{equipment.roomName || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeVariant(equipment.status)}>
                        {equipment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatPrice(equipment.unitPrice)}</TableCell>
                    <TableCell>{equipment.purchaseDate || '-'}</TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-500">
                      {formatDateTime(equipment.createdAt)}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex items-center gap-1">
                        <Button asChild variant="ghost" size="sm">
                          <Link to={`/equipments/${equipment.id}`}>
                            <Eye className="size-4" />
                            查看
                          </Link>
                        </Button>
                        {canEdit ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setFormDialog({ mode: 'edit', equipment })
                              }
                            >
                              <Pencil className="size-4" />
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setStatusEquipment(equipment)}
                            >
                              改状态
                            </Button>
                          </>
                        ) : null}
                        {canDelete ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteEquipment(equipment)}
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
        <EquipmentFormDialog
          mode={formDialog.mode}
          equipment={formDialog.equipment}
          categories={categories}
          rooms={rooms}
          onClose={() => setFormDialog(null)}
          onSaved={handleFormSaved}
        />
      ) : null}
      {statusEquipment ? (
        <EquipmentStatusDialog
          equipment={statusEquipment}
          onClose={() => setStatusEquipment(null)}
          onSaved={() => {
            setStatusEquipment(null)
            setReloadKey((key) => key + 1)
          }}
        />
      ) : null}
      {deleteEquipment ? (
        <DeleteEquipmentDialog
          equipment={deleteEquipment}
          onClose={() => setDeleteEquipment(null)}
          onDeleted={handleDeleted}
        />
      ) : null}
    </div>
  )
}
