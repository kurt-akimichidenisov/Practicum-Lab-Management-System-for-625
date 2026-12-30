import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import type {
  ApiResult,
  EquipmentDetail,
  EquipmentStatusLog,
  PageResult,
} from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const LOG_PAGE_SIZE = 10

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

export function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [equipment, setEquipment] = useState<EquipmentDetail | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [error, setError] = useState(() => (id ? '' : '设备不存在'))

  const [logs, setLogs] = useState<EquipmentStatusLog[]>([])
  const [logTotal, setLogTotal] = useState(0)
  const [logPage, setLogPage] = useState(1)
  const [logsLoading, setLogsLoading] = useState(Boolean(id))
  const [logError, setLogError] = useState('')

  useEffect(() => {
    if (!id) return
    let cancelled = false

    api
      .get<ApiResult<EquipmentDetail>>(`/equipments/${id}`)
      .then((response) => {
        if (cancelled) return
        setEquipment(response.data.data)
      })
      .catch((err) => {
        if (cancelled) return
        setEquipment(null)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!id) return
    let cancelled = false

    api
      .get<ApiResult<PageResult<EquipmentStatusLog>>>(`/equipments/${id}/status-logs`, {
        params: { page: logPage, size: LOG_PAGE_SIZE },
      })
      .then((response) => {
        if (cancelled) return
        const pageData = response.data.data
        const totalCount = Number(pageData.total) || 0
        const pages = Math.max(1, Math.ceil(totalCount / LOG_PAGE_SIZE))
        if (logPage > pages) {
          setLogPage(pages)
          return
        }
        setLogs(Array.isArray(pageData.list) ? pageData.list : [])
        setLogTotal(totalCount)
        setLogError('')
      })
      .catch((err) => {
        if (cancelled) return
        setLogs([])
        setLogTotal(0)
        setLogError(err instanceof Error ? err.message : '状态记录加载失败')
      })
      .finally(() => {
        if (!cancelled) {
          setLogsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, logPage])

  const totalLogPages = Math.max(1, Math.ceil(logTotal / LOG_PAGE_SIZE))

  const handleLogPageChange = (page: number) => {
    setLogsLoading(true)
    setLogError('')
    setLogPage(Math.min(Math.max(page, 1), totalLogPages))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" aria-label="返回设备列表">
            <Link to="/equipments">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {equipment ? equipment.equipmentName : '设备详情'}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-500">
              设备基本信息、当前借用情况与状态变更记录
            </p>
          </div>
        </div>
        {equipment ? (
          <Badge variant={statusBadgeVariant(equipment.status)}>
            {equipment.status}
          </Badge>
        ) : null}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-flex items-center gap-2 text-neutral-500">
            <Loader2 className="size-5 animate-spin" />
            加载中…
          </span>
        </div>
      ) : error || !equipment ? (
        <Card className="py-0">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div
              role="alert"
              className="w-full max-w-md rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error || '设备不存在'}
            </div>
            <Button asChild variant="outline">
              <Link to="/equipments">返回设备列表</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="py-0">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-base">基本信息</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs text-neutral-500">设备编号</dt>
                  <dd className="mt-1 text-sm font-medium">{equipment.equipmentCode}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">设备名称</dt>
                  <dd className="mt-1 text-sm font-medium">{equipment.equipmentName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">设备类别</dt>
                  <dd className="mt-1 text-sm">
                    {equipment.categoryName || equipment.categoryCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">规格型号</dt>
                  <dd className="mt-1 text-sm">{equipment.modelSpec || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">所属实训室</dt>
                  <dd className="mt-1 text-sm">{equipment.roomName || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">状态</dt>
                  <dd className="mt-1">
                    <Badge variant={statusBadgeVariant(equipment.status)}>
                      {equipment.status}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">单价（元）</dt>
                  <dd className="mt-1 text-sm">{formatPrice(equipment.unitPrice)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">购置日期</dt>
                  <dd className="mt-1 text-sm">{equipment.purchaseDate || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">创建时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(equipment.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">更新时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(equipment.updatedAt)}</dd>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <dt className="text-xs text-neutral-500">备注</dt>
                  <dd className="mt-1 text-sm">{equipment.remark || '-'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">当前借用情况</CardTitle>
              <Button asChild variant="outline" size="sm">
                <Link to="/borrows">查看借用记录</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-4">
              {equipment.currentBorrow ? (
                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-neutral-500">借用人</dt>
                    <dd className="mt-1 text-sm font-medium">
                      {equipment.currentBorrow.borrowerName || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500">借出时间</dt>
                    <dd className="mt-1 text-sm">
                      {formatDateTime(equipment.currentBorrow.borrowTime)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500">应还时间</dt>
                    <dd className="mt-1 text-sm">
                      {formatDateTime(equipment.currentBorrow.dueTime)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-neutral-500">当前无借用中记录</p>
              )}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">状态变更记录</CardTitle>
              <span className="text-sm text-neutral-500">共 {logTotal} 条</span>
            </CardHeader>
            <CardContent className="p-0">
              {logError ? (
                <div
                  role="alert"
                  className="border-b border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  状态记录加载失败：{logError}
                </div>
              ) : null}
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">变更时间</TableHead>
                    <TableHead>变更前</TableHead>
                    <TableHead>变更后</TableHead>
                    <TableHead>变更原因</TableHead>
                    <TableHead className="pr-4">操作人</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logsLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        <span className="inline-flex items-center gap-2 text-neutral-500">
                          <Loader2 className="size-4 animate-spin" />
                          加载中…
                        </span>
                      </TableCell>
                    </TableRow>
                  ) : logs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-neutral-500"
                      >
                        暂无状态变更记录
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap pl-4 text-neutral-600">
                          {formatDateTime(log.changeTime)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusBadgeVariant(log.beforeStatus)}>
                            {log.beforeStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusBadgeVariant(log.afterStatus)}>
                            {log.afterStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[280px] whitespace-normal">
                          {log.changeReason}
                        </TableCell>
                        <TableCell className="pr-4">{log.operatorName || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <span className="text-sm text-neutral-500">共 {logTotal} 条</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={logsLoading || logPage <= 1}
                  onClick={() => handleLogPageChange(logPage - 1)}
                >
                  <ChevronLeft className="size-4" />
                  上一页
                </Button>
                <span className="min-w-20 text-center text-sm text-neutral-600">
                  第 {logPage} / {totalLogPages} 页
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={logsLoading || logPage >= totalLogPages}
                  onClick={() => handleLogPageChange(logPage + 1)}
                >
                  下一页
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
