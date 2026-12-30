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
  LabRoom,
  LabRoomCreatePayload,
  LabRoomUpdatePayload,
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
const ROOM_STATUS_OPTIONS = ['可用', '维修', '停用'] as const

type RoomStatus = (typeof ROOM_STATUS_OPTIONS)[number]
type SortField = 'roomCode' | 'floorNo' | 'capacity' | 'createdAt'
type SortOrder = 'asc' | 'desc'

const EMPTY_FILTER_FORM = {
  roomName: '',
  floorNo: '',
  minCapacity: '',
  status: 'all',
}

interface QueryState {
  roomName: string
  floorNo: string
  minCapacity: string
  status: string
  page: number
  sortField: SortField | ''
  sortOrder: SortOrder
}

const EMPTY_QUERY: QueryState = {
  roomName: '',
  floorNo: '',
  minCapacity: '',
  status: '',
  page: 1,
  sortField: '',
  sortOrder: 'asc',
}

interface RoomFormState {
  roomCode: string
  roomName: string
  building: string
  floorNo: string
  capacity: string
  status: string
  occupancyInfo: string
  remark: string
}

function buildEmptyRoomForm(): RoomFormState {
  return {
    roomCode: '',
    roomName: '',
    building: '',
    floorNo: '',
    capacity: '',
    status: '可用',
    occupancyInfo: '',
    remark: '',
  }
}

function buildRoomForm(room: LabRoom): RoomFormState {
  return {
    roomCode: room.roomCode,
    roomName: room.roomName,
    building: room.building ?? '',
    floorNo: room.floorNo,
    capacity: String(room.capacity),
    status: room.status,
    occupancyInfo: room.occupancyInfo ?? '',
    remark: room.remark ?? '',
  }
}

function validateRoomForm(form: RoomFormState, create: boolean): string | null {
  const roomCode = form.roomCode.trim()
  const roomName = form.roomName.trim()
  const floorNo = form.floorNo.trim()
  const capacityText = form.capacity.trim()

  if (!roomCode) return '实训室编号不能为空'
  if (roomCode.length > 32) return '实训室编号长度不能超过32'
  if (!roomName) return '实训室名称不能为空'
  if (roomName.length > 100) return '实训室名称长度不能超过100'
  if (form.building.trim().length > 64) return '所在楼栋长度不能超过64'
  if (!floorNo) return '所在楼层不能为空'
  if (floorNo.length > 20) return '所在楼层长度不能超过20'
  if (!capacityText) return '容纳人数不能为空'
  const capacity = Number(capacityText)
  if (
    !Number.isInteger(capacity) ||
    capacity <= 0 ||
    capacity > 2147483647
  ) {
    return '容纳人数必须为大于0的整数'
  }
  if (form.occupancyInfo.trim().length > 200) return '占用说明长度不能超过200'
  if (form.remark.trim().length > 300) return '备注长度不能超过300'
  if (create && !ROOM_STATUS_OPTIONS.includes(form.status as RoomStatus)) {
    return '状态只能是可用、维修、停用'
  }
  return null
}

function statusVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === '可用') return 'default'
  if (status === '维修') return 'outline'
  return 'secondary'
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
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

function RoomFormDialog({
  mode,
  room,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  room: LabRoom | null
  onClose: () => void
  onSaved: (created: boolean) => void
}) {
  const [form, setForm] = useState<RoomFormState>(() =>
    mode === 'edit' && room ? buildRoomForm(room) : buildEmptyRoomForm(),
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const message = validateRoomForm(form, mode === 'create')
    if (message) {
      setError(message)
      toast.error(message)
      return
    }

    const base = {
      room_code: form.roomCode.trim(),
      room_name: form.roomName.trim(),
      building: form.building.trim() || null,
      floor_no: form.floorNo.trim(),
      capacity: Number(form.capacity.trim()),
      occupancy_info: form.occupancyInfo.trim() || null,
      remark: form.remark.trim() || null,
    }

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'create') {
        const payload: LabRoomCreatePayload = { ...base, status: form.status }
        await api.post<ApiResult<LabRoom>>('/lab-rooms', payload)
        toast.success('新增实训室成功')
      } else if (room) {
        const payload: LabRoomUpdatePayload = base
        await api.put<ApiResult<LabRoom>>(`/lab-rooms/${room.id}`, payload)
        toast.success('修改实训室成功')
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
            <DialogTitle>{mode === 'create' ? '新增实训室' : '编辑实训室'}</DialogTitle>
            <DialogDescription>
              {mode === 'create'
                ? '填写实训室基本信息，带 * 为必填项。'
                : '修改实训室基本信息与占用说明，状态请使用“改状态”操作调整。'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="room-code">实训室编号 *</Label>
              <Input
                id="room-code"
                value={form.roomCode}
                maxLength={32}
                placeholder="如 R101"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, roomCode: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-name">实训室名称 *</Label>
              <Input
                id="room-name"
                value={form.roomName}
                maxLength={100}
                placeholder="如 计算机基础实训室"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, roomName: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-building">所在楼栋</Label>
              <Input
                id="room-building"
                value={form.building}
                maxLength={64}
                placeholder="如 实训楼A"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, building: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-floor">所在楼层 *</Label>
              <Input
                id="room-floor"
                value={form.floorNo}
                maxLength={20}
                placeholder="如 1"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, floorNo: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-capacity">容纳人数 *</Label>
              <Input
                id="room-capacity"
                type="number"
                min={1}
                step={1}
                value={form.capacity}
                placeholder="大于 0 的整数"
                disabled={submitting}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, capacity: event.target.value }))
                }
              />
            </div>
            {mode === 'create' ? (
              <div className="space-y-2">
                <Label htmlFor="room-status">状态</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, status: value }))
                  }
                  disabled={submitting}
                >
                  <SelectTrigger id="room-status" className="w-full">
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOM_STATUS_OPTIONS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="room-occupancy">占用说明</Label>
            <Textarea
              id="room-occupancy"
              value={form.occupancyInfo}
              maxLength={200}
              rows={2}
              placeholder="如 当前空闲"
              disabled={submitting}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, occupancyInfo: event.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-remark">备注</Label>
            <Textarea
              id="room-remark"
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

function RoomStatusDialog({
  room,
  onClose,
  onSaved,
}: {
  room: LabRoom
  onClose: () => void
  onSaved: () => void
}) {
  const [status, setStatus] = useState(room.status)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    if (!ROOM_STATUS_OPTIONS.includes(status as RoomStatus)) {
      const message = '状态只能是可用、维修、停用'
      setError(message)
      toast.error(message)
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await api.patch<ApiResult<LabRoom>>(`/lab-rooms/${room.id}/status`, { status })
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
        <form className="space-y-4" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>修改实训室状态</DialogTitle>
            <DialogDescription>
              实训室 {room.roomCode}（{room.roomName}）当前状态：{room.status}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="status-select">新状态</Label>
            <Select
              value={status}
              onValueChange={setStatus}
              disabled={submitting}
            >
              <SelectTrigger id="status-select" className="w-full">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                {ROOM_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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

function DeleteRoomDialog({
  room,
  onClose,
  onDeleted,
}: {
  room: LabRoom
  onClose: () => void
  onDeleted: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    try {
      await api.delete<ApiResult<null>>(`/lab-rooms/${room.id}`)
      toast.success('删除实训室成功')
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
          <AlertDialogTitle>确认删除实训室？</AlertDialogTitle>
          <AlertDialogDescription>
            即将删除实训室 {room.roomCode}（{room.roomName}）。若实训室下还有设备将无法删除，删除后不可恢复。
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

export function RoomsPage() {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')
  const canDelete = actions.includes('delete')

  const [filterForm, setFilterForm] = useState({ ...EMPTY_FILTER_FORM })
  const [query, setQuery] = useState<QueryState>({ ...EMPTY_QUERY })
  const [reloadKey, setReloadKey] = useState(0)
  const [rooms, setRooms] = useState<LabRoom[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    room: LabRoom | null
  } | null>(null)
  const [statusRoom, setStatusRoom] = useState<LabRoom | null>(null)
  const [deleteRoom, setDeleteRoom] = useState<LabRoom | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchRooms = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
        }
        if (query.roomName) params.roomName = query.roomName
        if (query.floorNo) params.floorNo = query.floorNo
        if (query.minCapacity) params.minCapacity = query.minCapacity
        if (query.status) params.status = query.status
        if (query.sortField) {
          params.sortField = query.sortField
          params.sortOrder = query.sortOrder
        }

        const response = await api.get<ApiResult<PageResult<LabRoom>>>('/lab-rooms', {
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
        setRooms(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setRooms([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchRooms()
    return () => {
      cancelled = true
    }
  }, [query, reloadKey])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const minCapacity = filterForm.minCapacity.trim()
    if (minCapacity) {
      const parsed = Number(minCapacity)
      if (!Number.isInteger(parsed) || parsed < 1) {
        toast.error('最小容量必须为正整数')
        return
      }
    }
    setQuery((prev) => ({
      ...prev,
      roomName: filterForm.roomName.trim(),
      floorNo: filterForm.floorNo.trim(),
      minCapacity,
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
    const shouldGoBack = rooms.length === 1 && query.page > 1
    setDeleteRoom(null)
    if (shouldGoBack) {
      setQuery((prev) => ({ ...prev, page: prev.page - 1 }))
    }
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">实训室管理</h1>
          <p className="mt-1 text-sm text-neutral-500">查询实训室信息与当前占用情况</p>
        </div>
        {canAdd ? (
          <Button onClick={() => setFormDialog({ mode: 'create', room: null })}>
            <Plus className="size-4" />
            新增实训室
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
              <Label htmlFor="roomName">名称 / 编号</Label>
              <Input
                id="roomName"
                placeholder="名称或编号关键字"
                value={filterForm.roomName}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, roomName: event.target.value }))
                }
              />
            </div>
            <div className="flex w-28 flex-col gap-1.5">
              <Label htmlFor="floorNo">楼层</Label>
              <Input
                id="floorNo"
                placeholder="如 1"
                value={filterForm.floorNo}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, floorNo: event.target.value }))
                }
              />
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="minCapacity">最小容量</Label>
              <Input
                id="minCapacity"
                type="number"
                min={1}
                step={1}
                placeholder="如 40"
                value={filterForm.minCapacity}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, minCapacity: event.target.value }))
                }
              />
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="status">状态</Label>
              <Select
                value={filterForm.status}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="可用">可用</SelectItem>
                  <SelectItem value="维修">维修</SelectItem>
                  <SelectItem value="停用">停用</SelectItem>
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
          <CardTitle className="text-base">实训室列表</CardTitle>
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
                  field="roomCode"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                  className="pl-4"
                />
                <TableHead>名称</TableHead>
                <TableHead>楼栋</TableHead>
                <SortableHead
                  label="楼层"
                  field="floorNo"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="容量"
                  field="capacity"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <TableHead>状态</TableHead>
                <TableHead>占用说明</TableHead>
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
                  <TableCell colSpan={9} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : rooms.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的实训室
                  </TableCell>
                </TableRow>
              ) : (
                rooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="pl-4 font-medium">{room.roomCode}</TableCell>
                    <TableCell>{room.roomName}</TableCell>
                    <TableCell>{room.building || '-'}</TableCell>
                    <TableCell>{room.floorNo}</TableCell>
                    <TableCell>{room.capacity}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(room.status)}>{room.status}</Badge>
                    </TableCell>
                    <TableCell
                      className="max-w-[200px] truncate"
                      title={room.occupancyInfo || ''}
                    >
                      {room.occupancyInfo || '-'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-500">
                      {formatDateTime(room.createdAt)}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex items-center gap-1">
                        <Button asChild variant="ghost" size="sm">
                          <Link to={`/rooms/${room.id}`}>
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
                                setFormDialog({ mode: 'edit', room })
                              }
                            >
                              <Pencil className="size-4" />
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setStatusRoom(room)}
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
                            onClick={() => setDeleteRoom(room)}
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
        <RoomFormDialog
          mode={formDialog.mode}
          room={formDialog.room}
          onClose={() => setFormDialog(null)}
          onSaved={handleFormSaved}
        />
      ) : null}
      {statusRoom ? (
        <RoomStatusDialog
          room={statusRoom}
          onClose={() => setStatusRoom(null)}
          onSaved={() => {
            setStatusRoom(null)
            setReloadKey((key) => key + 1)
          }}
        />
      ) : null}
      {deleteRoom ? (
        <DeleteRoomDialog
          room={deleteRoom}
          onClose={() => setDeleteRoom(null)}
          onDeleted={handleDeleted}
        />
      ) : null}
    </div>
  )
}
