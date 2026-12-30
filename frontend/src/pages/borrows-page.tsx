import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import type {
  ApiResult,
  BorrowCreatePayload,
  BorrowRecord,
  Equipment,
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
const IDLE_DEVICE_PAGE_SIZE = 50
const BORROW_STATUS_OPTIONS = ['借用中', '已归还'] as const

type SortField = 'borrowTime' | 'dueTime' | 'returnTime'
type SortOrder = 'asc' | 'desc'
type OverdueFilter = '' | 'true' | 'false'

interface QueryState {
  keyword: string
  borrowStatus: string
  overdue: OverdueFilter
  page: number
  sortField: SortField
  sortOrder: SortOrder
}

const EMPTY_FILTER_FORM = {
  keyword: '',
  borrowStatus: 'all',
  overdue: 'all',
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function toDateTimeLocalValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function normalizeDueTime(value: string): string {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00` : value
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
  sortField: SortField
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

function BorrowCreateDialog({
  isLabAdmin,
  onClose,
  onCreated,
}: {
  isLabAdmin: boolean
  onClose: () => void
  onCreated: () => void
}) {
  const [keywordInput, setKeywordInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [searchNonce, setSearchNonce] = useState(0)
  const [devices, setDevices] = useState<Equipment[]>([])
  const [devicesLoading, setDevicesLoading] = useState(true)
  const [devicesError, setDevicesError] = useState('')
  const [equipmentId, setEquipmentId] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [minDueTime] = useState(() => toDateTimeLocalValue(new Date()))
  const [purpose, setPurpose] = useState('')
  const [borrowerUsername, setBorrowerUsername] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const fetchIdleDevices = async () => {
      setDevicesLoading(true)
      setDevicesError('')
      try {
        const params: Record<string, string | number> = {
          page: 1,
          size: IDLE_DEVICE_PAGE_SIZE,
        }
        if (keyword) params.keyword = keyword
        const response = await api.get<ApiResult<PageResult<Equipment>>>(
          '/equipments/idle',
          { params },
        )
        if (cancelled) return
        const list = Array.isArray(response.data.data.list)
          ? response.data.data.list
          : []
        setDevices(list)
        setEquipmentId((prev) =>
          list.some((device) => String(device.id) === prev) ? prev : '',
        )
      } catch (err) {
        if (cancelled) return
        setDevices([])
        setEquipmentId('')
        setDevicesError(err instanceof Error ? err.message : '闲置设备加载失败')
      } finally {
        if (!cancelled) {
          setDevicesLoading(false)
        }
      }
    }
    void fetchIdleDevices()
    return () => {
      cancelled = true
    }
  }, [keyword, searchNonce])

  const handleDeviceSearch = () => {
    if (submitting) return
    setKeyword(keywordInput.trim())
    setSearchNonce((value) => value + 1)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    if (!equipmentId) {
      setError('请选择要借用的设备')
      toast.error('请选择要借用的设备')
      return
    }
    if (!devices.some((device) => String(device.id) === equipmentId)) {
      setError('请选择有效的闲置设备')
      toast.error('请选择有效的闲置设备')
      return
    }
    if (!dueTime) {
      setError('应还时间不能为空')
      toast.error('应还时间不能为空')
      return
    }
    const dueTimestamp = new Date(dueTime).getTime()
    if (!Number.isFinite(dueTimestamp)) {
      setError('应还时间格式不正确')
      toast.error('应还时间格式不正确')
      return
    }
    if (dueTimestamp <= Date.now()) {
      setError('应还时间必须晚于当前时间')
      toast.error('应还时间必须晚于当前时间')
      return
    }
    if (purpose.trim().length > 200) {
      setError('借用用途长度不能超过200')
      toast.error('借用用途长度不能超过200')
      return
    }
    if (isLabAdmin && borrowerUsername.trim().length > 50) {
      setError('借用人账号长度不能超过50')
      toast.error('借用人账号长度不能超过50')
      return
    }

    const payload: BorrowCreatePayload = {
      equipmentId: Number(equipmentId),
      dueTime: normalizeDueTime(dueTime),
      purpose: purpose.trim() || null,
    }
    if (isLabAdmin && borrowerUsername.trim()) {
      payload.borrowerUsername = borrowerUsername.trim()
    }

    setSubmitting(true)
    setError('')
    try {
      await api.post<ApiResult<BorrowRecord>>('/borrows', payload)
      toast.success('借用登记成功')
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const deviceHint = devicesLoading
    ? '正在加载闲置设备…'
    : devicesError
      ? `加载失败：${devicesError}`
      : devices.length === 0
        ? '暂无可借用的闲置设备'
        : `共 ${devices.length} 台闲置设备${devices.length >= IDLE_DEVICE_PAGE_SIZE ? '（仅显示前 50 条，可通过关键字搜索）' : ''}`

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
            <DialogTitle>登记借用</DialogTitle>
            <DialogDescription>
              选择一台闲置设备，填写应还时间和用途。提交后设备将变为在用。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="borrow-device-keyword">搜索闲置设备</Label>
            <div className="flex gap-2">
              <Input
                id="borrow-device-keyword"
                value={keywordInput}
                placeholder="设备编号或名称"
                disabled={submitting || devicesLoading}
                onChange={(event) => setKeywordInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    handleDeviceSearch()
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={submitting || devicesLoading}
                onClick={handleDeviceSearch}
              >
                <Search className="size-4" />
                搜索
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="borrow-device">借用设备 *</Label>
            <Select
              value={equipmentId}
              onValueChange={setEquipmentId}
              disabled={submitting || devicesLoading || devices.length === 0}
            >
              <SelectTrigger id="borrow-device" className="w-full">
                <SelectValue
                  placeholder={devicesLoading ? '正在加载闲置设备…' : '请选择闲置设备'}
                />
              </SelectTrigger>
              <SelectContent>
                {devices.map((device) => (
                  <SelectItem key={device.id} value={String(device.id)}>
                    {device.equipmentCode} {device.equipmentName}
                    {device.roomName ? `（${device.roomName}）` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-neutral-500">{deviceHint}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="borrow-due-time">应还时间 *</Label>
            <Input
              id="borrow-due-time"
              type="datetime-local"
              min={minDueTime}
              value={dueTime}
              disabled={submitting}
              onChange={(event) => setDueTime(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="borrow-purpose">借用用途</Label>
            <Textarea
              id="borrow-purpose"
              value={purpose}
              maxLength={200}
              rows={2}
              placeholder="选填，如课程实验"
              disabled={submitting}
              onChange={(event) => setPurpose(event.target.value)}
            />
          </div>

          {isLabAdmin ? (
            <div className="space-y-2">
              <Label htmlFor="borrow-borrower-username">借用人账号</Label>
              <Input
                id="borrow-borrower-username"
                value={borrowerUsername}
                maxLength={50}
                placeholder="不填则借给自己"
                disabled={submitting}
                onChange={(event) => setBorrowerUsername(event.target.value)}
              />
              <p className="text-xs text-neutral-500">
                仅实训室管理员可代他人登记，借用人必须存在且已启用。
              </p>
            </div>
          ) : null}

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
              {submitting ? '提交中…' : '登记借用'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ReturnBorrowDialog({
  record,
  onClose,
  onReturned,
}: {
  record: BorrowRecord
  onClose: () => void
  onReturned: () => void
}) {
  const [returning, setReturning] = useState(false)

  const handleReturn = async () => {
    if (returning) return
    setReturning(true)
    try {
      await api.put<ApiResult<BorrowRecord>>(`/borrows/${record.id}/return`)
      toast.success('归还成功')
      onReturned()
    } catch {
      // 后端错误提示已由请求拦截器通过 sonner 显示
    } finally {
      setReturning(false)
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !returning) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认归还设备？</AlertDialogTitle>
          <AlertDialogDescription>
            借用单 {record.borrowNo}，设备{' '}
            {record.equipmentCode || record.equipmentId}
            {record.equipmentName ? `（${record.equipmentName}）` : ''}
            ，借用人 {record.borrowerName || '-'}。归还后设备状态恢复为闲置。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={returning}>取消</AlertDialogCancel>
          <AlertDialogAction
            disabled={returning}
            onClick={(event) => {
              event.preventDefault()
              void handleReturn()
            }}
          >
            {returning ? <Loader2 className="size-4 animate-spin" /> : null}
            {returning ? '归还中…' : '归还'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function BorrowsPage() {
  const { user } = useAuth()
  const isLabAdmin = user?.roles.includes('LAB_ADMIN') ?? false
  const actions = user?.actions ?? []
  const canBorrow = actions.includes('borrow')
  const canReturn = actions.includes('return')
  const [searchParams] = useSearchParams()
  const overdueParam = searchParams.get('overdue')
  const initialOverdue: OverdueFilter =
    overdueParam === 'true' ? 'true' : overdueParam === 'false' ? 'false' : ''

  const [filterForm, setFilterForm] = useState({
    ...EMPTY_FILTER_FORM,
    overdue: initialOverdue || 'all',
  })
  const [query, setQuery] = useState<QueryState>({
    keyword: '',
    borrowStatus: '',
    overdue: initialOverdue,
    page: 1,
    sortField: 'borrowTime',
    sortOrder: 'desc',
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [records, setRecords] = useState<BorrowRecord[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [returnRecord, setReturnRecord] = useState<BorrowRecord | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchBorrows = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
          sortField: query.sortField,
          sortOrder: query.sortOrder,
        }
        if (query.keyword) params.keyword = query.keyword
        if (query.borrowStatus) params.borrowStatus = query.borrowStatus
        if (query.overdue) params.overdue = query.overdue

        const response = await api.get<ApiResult<PageResult<BorrowRecord>>>(
          '/borrows',
          { params },
        )
        if (cancelled) return
        const pageData = response.data.data
        const totalCount = Number(pageData.total) || 0
        const pages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
        if (query.page > pages) {
          setQuery((prev) => ({ ...prev, page: pages }))
          return
        }
        setRecords(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setRecords([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchBorrows()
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
      borrowStatus: filterForm.borrowStatus === 'all' ? '' : filterForm.borrowStatus,
      overdue:
        filterForm.overdue === 'all'
          ? ''
          : (filterForm.overdue as OverdueFilter),
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({ ...EMPTY_FILTER_FORM })
    setQuery((prev) => ({
      ...prev,
      keyword: '',
      borrowStatus: '',
      overdue: '',
      page: 1,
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

  const handleCreated = () => {
    setCreateDialogOpen(false)
    setQuery((prev) => ({ ...prev, page: 1 }))
    setReloadKey((key) => key + 1)
  }

  const handleReturned = () => {
    setReturnRecord(null)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">借用归还</h1>
          <p className="mt-1 text-sm text-neutral-500">
            查询设备借用记录，登记借用与归还，跟踪超期情况
          </p>
        </div>
        {canBorrow ? (
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="size-4" />
            登记借用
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
              <Label htmlFor="borrowKeyword">借用单号 / 设备编号</Label>
              <Input
                id="borrowKeyword"
                placeholder="借用单号或设备编号关键字"
                value={filterForm.keyword}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, keyword: event.target.value }))
                }
              />
            </div>
            <div className="flex w-36 flex-col gap-1.5">
              <Label htmlFor="filterBorrowStatus">借用状态</Label>
              <Select
                value={filterForm.borrowStatus}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, borrowStatus: value }))
                }
              >
                <SelectTrigger id="filterBorrowStatus" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {BORROW_STATUS_OPTIONS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="filterOverdue">超期情况</Label>
              <Select
                value={filterForm.overdue}
                onValueChange={(value) =>
                  setFilterForm((prev) => ({ ...prev, overdue: value }))
                }
              >
                <SelectTrigger id="filterOverdue" className="w-full">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="true">已超期</SelectItem>
                  <SelectItem value="false">未超期</SelectItem>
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
          <CardTitle className="text-base">借用记录</CardTitle>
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
                <TableHead className="pl-4">借用单号</TableHead>
                <TableHead>设备编号</TableHead>
                <TableHead>设备名称</TableHead>
                <TableHead>借用人</TableHead>
                <TableHead>经办人</TableHead>
                <SortableHead
                  label="借出时间"
                  field="borrowTime"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="应还时间"
                  field="dueTime"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="归还时间"
                  field="returnTime"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <TableHead>状态</TableHead>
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
              ) : records.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的借用记录
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="whitespace-nowrap pl-4 font-medium">
                      {record.borrowNo}
                    </TableCell>
                    <TableCell>{record.equipmentCode || '-'}</TableCell>
                    <TableCell>{record.equipmentName || '-'}</TableCell>
                    <TableCell>{record.borrowerName || '-'}</TableCell>
                    <TableCell>{record.handlerName || '-'}</TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-600">
                      {formatDateTime(record.borrowTime)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-600">
                      {formatDateTime(record.dueTime)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-600">
                      {formatDateTime(record.returnTime)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge
                          variant={
                            record.borrowStatus === '借用中' ? 'default' : 'secondary'
                          }
                        >
                          {record.borrowStatus}
                        </Badge>
                        {record.overdue ? (
                          <Badge variant="destructive">超期</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="pr-4">
                      {canReturn &&
                      record.borrowStatus === '借用中' &&
                      (isLabAdmin || record.borrowerId === user?.id) ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setReturnRecord(record)}
                        >
                          <RotateCcw className="size-4" />
                          归还
                        </Button>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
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

      {createDialogOpen ? (
        <BorrowCreateDialog
          isLabAdmin={isLabAdmin}
          onClose={() => setCreateDialogOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}

      {returnRecord ? (
        <ReturnBorrowDialog
          record={returnRecord}
          onClose={() => setReturnRecord(null)}
          onReturned={handleReturned}
        />
      ) : null}
    </div>
  )
}
