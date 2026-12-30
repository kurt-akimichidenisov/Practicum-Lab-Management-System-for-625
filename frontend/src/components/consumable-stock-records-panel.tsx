import { useEffect, useState, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react'
import api from '@/lib/api'
import type {
  ApiResult,
  ConsumableStockRecord,
  PageResult,
} from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

const PAGE_SIZE = 10
const RECORD_TYPES = ['入库', '领用出库'] as const

interface QueryState {
  keyword: string
  type: string
  startDate: string
  endDate: string
  page: number
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
}

export function ConsumableStockRecordsPanel({ mode }: { mode: 'all' | 'mine' }) {
  const isMine = mode === 'mine'
  const [filterForm, setFilterForm] = useState({
    keyword: '',
    type: 'all',
    startDate: '',
    endDate: '',
  })
  const [query, setQuery] = useState<QueryState>({
    keyword: '',
    type: '',
    startDate: '',
    endDate: '',
    page: 1,
  })
  const [records, setRecords] = useState<ConsumableStockRecord[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const fetchRecords = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
        }
        if (query.keyword) params.keyword = query.keyword
        if (!isMine && query.type) params.type = query.type
        if (query.startDate) params.startDate = query.startDate
        if (query.endDate) params.endDate = query.endDate

        const response = await api.get<ApiResult<PageResult<ConsumableStockRecord>>>(
          '/consumables/stock-records',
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
    void fetchRecords()
    return () => {
      cancelled = true
    }
  }, [query, isMine])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setQuery((prev) => ({
      ...prev,
      keyword: filterForm.keyword.trim(),
      type: isMine || filterForm.type === 'all' ? '' : filterForm.type,
      startDate: filterForm.startDate,
      endDate: filterForm.endDate,
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({
      keyword: '',
      type: 'all',
      startDate: '',
      endDate: '',
    })
    setQuery((prev) => ({
      ...prev,
      keyword: '',
      type: '',
      startDate: '',
      endDate: '',
      page: 1,
    }))
  }

  const handlePageChange = (page: number) => {
    setQuery((prev) => ({
      ...prev,
      page: Math.min(Math.max(page, 1), totalPages),
    }))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">
            {isMine ? '我的领用' : '出入库记录'}
          </h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            {isMine
              ? '仅显示本人作为领用人的出库记录，按登记时间倒序'
              : '显示全部入库与领用出库记录，按登记时间倒序'}
          </p>
        </div>
        <span className="text-sm text-neutral-500">共 {total} 条</span>
      </div>

      <Card className="py-0">
        <CardContent className="p-4">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={handleSearch}
            noValidate
          >
            <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
              <Label htmlFor="stockRecordKeyword">耗材编号 / 名称</Label>
              <Input
                id="stockRecordKeyword"
                placeholder="耗材编号或名称关键字"
                value={filterForm.keyword}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, keyword: event.target.value }))
                }
              />
            </div>
            {!isMine ? (
              <div className="flex w-32 flex-col gap-1.5">
                <Label htmlFor="filterRecordType">类型</Label>
                <Select
                  value={filterForm.type}
                  onValueChange={(value) =>
                    setFilterForm((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger id="filterRecordType" className="w-full">
                    <SelectValue placeholder="全部" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    {RECORD_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="flex w-40 flex-col gap-1.5">
              <Label htmlFor="filterRecordStart">登记开始日期</Label>
              <Input
                id="filterRecordStart"
                type="date"
                value={filterForm.startDate}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, startDate: event.target.value }))
                }
              />
            </div>
            <div className="flex w-40 flex-col gap-1.5">
              <Label htmlFor="filterRecordEnd">登记结束日期</Label>
              <Input
                id="filterRecordEnd"
                type="date"
                value={filterForm.endDate}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, endDate: event.target.value }))
                }
              />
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
          <CardTitle className="text-base">{isMine ? '我的领用记录' : '记录列表'}</CardTitle>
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
                <TableHead className="pl-4">单号</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>耗材编号</TableHead>
                <TableHead>耗材名称</TableHead>
                <TableHead>单位</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>单价</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>领用人</TableHead>
                <TableHead>经办人</TableHead>
                <TableHead>登记时间</TableHead>
                <TableHead className="pr-4">备注</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : records.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={12}
                    className="h-24 text-center text-neutral-500"
                  >
                    {isMine ? '暂无本人领用记录' : '暂无符合条件的出入库记录'}
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="whitespace-nowrap pl-4 font-medium">
                      {record.recordNo}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          record.recordType === '入库' ? 'secondary' : 'default'
                        }
                      >
                        {record.recordType}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.consumableCode || '-'}</TableCell>
                    <TableCell>{record.consumableName || '-'}</TableCell>
                    <TableCell>{record.unit || '-'}</TableCell>
                    <TableCell>{record.quantity}</TableCell>
                    <TableCell>{formatMoney(record.unitPrice)}</TableCell>
                    <TableCell>{formatMoney(record.totalAmount)}</TableCell>
                    <TableCell>{record.recipientName || '-'}</TableCell>
                    <TableCell>{record.operatorName || '-'}</TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-600">
                      {formatDateTime(record.recordTime)}
                    </TableCell>
                    <TableCell className="max-w-[240px] whitespace-normal pr-4">
                      {record.remark || '-'}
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
    </div>
  )
}
