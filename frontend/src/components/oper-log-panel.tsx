import { useEffect, useState, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react'
import api from '@/lib/api'
import type { ApiResult, OperLog, PageResult } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const PAGE_SIZE = 10
const EMPTY_FILTER = {
  moduleName: '',
  operatorName: '',
  operType: '',
  startTime: '',
  endTime: '',
}

interface OperLogQueryState {
  moduleName: string
  operatorName: string
  operType: string
  startTime: string
  endTime: string
  page: number
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export function OperLogPanel() {
  const [filterForm, setFilterForm] = useState({ ...EMPTY_FILTER })
  const [query, setQuery] = useState<OperLogQueryState>({
    moduleName: '',
    operatorName: '',
    operType: '',
    startTime: '',
    endTime: '',
    page: 1,
  })
  const [logs, setLogs] = useState<OperLog[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const fetchLogs = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number> = {
          page: query.page,
          size: PAGE_SIZE,
        }
        if (query.moduleName) params.moduleName = query.moduleName
        if (query.operatorName) params.operatorName = query.operatorName
        if (query.operType) params.operType = query.operType
        if (query.startTime) params.startTime = query.startTime
        if (query.endTime) params.endTime = query.endTime

        const response = await api.get<ApiResult<PageResult<OperLog>>>(
          '/sys/oper-logs',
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
        setLogs(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setLogs([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchLogs()
    return () => {
      cancelled = true
    }
  }, [query])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setQuery((prev) => ({
      ...prev,
      moduleName: filterForm.moduleName.trim(),
      operatorName: filterForm.operatorName.trim(),
      operType: filterForm.operType.trim(),
      startTime: filterForm.startTime,
      endTime: filterForm.endTime,
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({ ...EMPTY_FILTER })
    setQuery((prev) => ({
      ...prev,
      moduleName: '',
      operatorName: '',
      operType: '',
      startTime: '',
      endTime: '',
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
          <h2 className="text-lg font-medium">操作日志</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            按操作时间倒序查看系统操作记录，支持模块、操作人、操作类型和时间区间筛选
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
            <div className="flex w-40 flex-col gap-1.5">
              <Label htmlFor="operLogModule">模块</Label>
              <Input
                id="operLogModule"
                placeholder="如 系统设置"
                value={filterForm.moduleName}
                onChange={(event) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    moduleName: event.target.value,
                  }))
                }
              />
            </div>
            <div className="flex w-36 flex-col gap-1.5">
              <Label htmlFor="operLogOperator">操作人姓名</Label>
              <Input
                id="operLogOperator"
                placeholder="姓名关键字"
                value={filterForm.operatorName}
                onChange={(event) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    operatorName: event.target.value,
                  }))
                }
              />
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="operLogType">操作类型</Label>
              <Input
                id="operLogType"
                placeholder="如 修改"
                value={filterForm.operType}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, operType: event.target.value }))
                }
              />
            </div>
            <div className="flex w-52 flex-col gap-1.5">
              <Label htmlFor="operLogStart">开始时间</Label>
              <Input
                id="operLogStart"
                type="datetime-local"
                value={filterForm.startTime}
                onChange={(event) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    startTime: event.target.value,
                  }))
                }
              />
            </div>
            <div className="flex w-52 flex-col gap-1.5">
              <Label htmlFor="operLogEnd">结束时间</Label>
              <Input
                id="operLogEnd"
                type="datetime-local"
                value={filterForm.endTime}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, endTime: event.target.value }))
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
          <CardTitle className="text-base">操作日志列表</CardTitle>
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
                <TableHead className="pl-4">操作时间</TableHead>
                <TableHead>操作人</TableHead>
                <TableHead>模块</TableHead>
                <TableHead>操作类型</TableHead>
                <TableHead>操作内容</TableHead>
                <TableHead>IP</TableHead>
                <TableHead className="pr-4">结果</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的操作日志
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap pl-4 text-neutral-600">
                      {formatDateTime(log.operTime)}
                    </TableCell>
                    <TableCell>{log.operatorName}</TableCell>
                    <TableCell>{log.moduleName}</TableCell>
                    <TableCell>{log.operType}</TableCell>
                    <TableCell className="max-w-[420px] whitespace-normal">
                      {log.operContent}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-500">
                      {log.requestIp || '-'}
                    </TableCell>
                    <TableCell className="pr-4">
                      {log.operResult === '成功' ? (
                        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                          成功
                        </Badge>
                      ) : (
                        <Badge variant="destructive">{log.operResult}</Badge>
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
    </div>
  )
}
