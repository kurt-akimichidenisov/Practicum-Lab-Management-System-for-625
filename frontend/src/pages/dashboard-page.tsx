import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  ArrowLeftRight,
  Boxes,
  DoorOpen,
  Loader2,
  Monitor,
  Package,
  RefreshCw,
  Users,
  type LucideIcon,
} from 'lucide-react'
import api from '@/lib/api'
import type {
  ApiResult,
  DashboardAlerts,
  DashboardSummary,
} from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '¥0.00'
  return `¥${Number(value).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
}: {
  title: string
  value: ReactNode
  detail: ReactNode
  icon: LucideIcon
}) {
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="gap-1 px-4">
        <CardDescription className="flex items-center gap-2 text-sm text-neutral-500">
          <Icon className="size-4" />
          {title}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <div className="text-3xl font-semibold tracking-tight text-neutral-900">
          {value}
        </div>
        <div className="mt-2 text-xs text-neutral-500">{detail}</div>
      </CardContent>
    </Card>
  )
}

function HighlightCount({ value }: { value: number }) {
  return (
    <span
      className={
        value > 0 ? 'font-medium text-destructive' : 'font-medium text-neutral-700'
      }
    >
      {value}
    </span>
  )
}

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [alerts, setAlerts] = useState<DashboardAlerts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    const loadDashboard = async () => {
      setLoading(true)
      setError('')
      try {
        const [summaryResponse, alertsResponse] = await Promise.all([
          api.get<ApiResult<DashboardSummary>>('/dashboard/summary'),
          api.get<ApiResult<DashboardAlerts>>('/dashboard/alerts'),
        ])
        if (cancelled) return
        setSummary(summaryResponse.data.data)
        setAlerts(alertsResponse.data.data)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadDashboard()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const hasSummaryData =
    summary !== null &&
    (summary.room !== null ||
      summary.equipment !== null ||
      summary.borrow !== null ||
      summary.asset !== null ||
      summary.consumable !== null ||
      summary.system !== null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">首页数据看板</h1>
        <p className="mt-1 text-sm text-neutral-500">
          查看当前角色可见的关键指标与预警
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-neutral-500" />
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <p role="alert" className="text-sm text-destructive">
              加载失败：{error}
            </p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-4" />
              重试
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {hasSummaryData ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {summary.room ? (
                <StatCard
                  title="实训室总数"
                  value={summary.room.total}
                  icon={DoorOpen}
                  detail={
                    <>
                      可用 {summary.room.available} · 维修{' '}
                      {summary.room.maintenance} · 停用{' '}
                      {summary.room.disabled}
                    </>
                  }
                />
              ) : null}
              {summary.equipment ? (
                <StatCard
                  title="设备总数"
                  value={summary.equipment.total}
                  icon={Monitor}
                  detail={
                    <>
                      在用 {summary.equipment.inUse} · 闲置{' '}
                      {summary.equipment.idle} · 维修{' '}
                      {summary.equipment.repair} · 报废{' '}
                      {summary.equipment.scrapped}
                    </>
                  }
                />
              ) : null}
              {summary.borrow ? (
                <StatCard
                  title="待归还借用"
                  value={summary.borrow.borrowing}
                  icon={ArrowLeftRight}
                  detail={
                    <>
                      其中超期 <HighlightCount value={summary.borrow.overdue} />{' '}
                      单
                    </>
                  }
                />
              ) : null}
              {summary.asset ? (
                <StatCard
                  title="固定资产"
                  value={summary.asset.total}
                  icon={Package}
                  detail={
                    <>
                      原值合计 {formatMoney(summary.asset.originalValueTotal)} ·
                      已到折旧年限 {summary.asset.depreciationDue}
                    </>
                  }
                />
              ) : null}
              {summary.consumable ? (
                <StatCard
                  title="耗材种类"
                  value={summary.consumable.total}
                  icon={Boxes}
                  detail={
                    <>
                      低库存种类{' '}
                      <HighlightCount value={summary.consumable.lowStock} /> 种
                    </>
                  }
                />
              ) : null}
              {summary.system ? (
                <StatCard
                  title="系统用户"
                  value={summary.system.totalUsers}
                  icon={Users}
                  detail={
                    <>
                      启用 {summary.system.enabledUsers} · 今日操作日志{' '}
                      {summary.system.todayOperLogs}
                    </>
                  }
                />
              ) : null}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-sm text-neutral-500">
                暂无可显示的统计数据
              </CardContent>
            </Card>
          )}

          {alerts ? (
            <div className="space-y-4">
              <Card className="gap-0 py-0">
                <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">超期借用</CardTitle>
                    <Badge
                      variant={
                        alerts.overdueBorrowTotal > 0
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {alerts.overdueBorrowTotal} 条
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">借用单号</TableHead>
                        <TableHead>设备编号</TableHead>
                        <TableHead>设备名称</TableHead>
                        <TableHead>借用人</TableHead>
                        <TableHead>应还时间</TableHead>
                        <TableHead className="pr-4">超期天数</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {alerts.overdueBorrows.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                          <TableCell
                            colSpan={6}
                            className="h-24 text-center text-neutral-500"
                          >
                            暂无预警
                          </TableCell>
                        </TableRow>
                      ) : (
                        alerts.overdueBorrows.map((record) => (
                          <TableRow key={record.borrowNo}>
                            <TableCell className="pl-4 font-medium">
                              {record.borrowNo}
                            </TableCell>
                            <TableCell>{record.equipmentCode}</TableCell>
                            <TableCell>{record.equipmentName}</TableCell>
                            <TableCell>{record.borrowerName}</TableCell>
                            <TableCell>{formatDateTime(record.dueTime)}</TableCell>
                            <TableCell className="pr-4">
                              <Badge variant="destructive">
                                {record.overdueDays} 天
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="justify-between gap-3 border-t px-4 py-3">
                  <span className="text-xs text-neutral-500">
                    {alerts.overdueBorrowTotal > alerts.overdueBorrows.length
                      ? `已显示前 ${alerts.overdueBorrows.length} 条，共 ${alerts.overdueBorrowTotal} 条`
                      : ''}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/borrows?overdue=true">查看全部</Link>
                  </Button>
                </CardFooter>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">库存预警</CardTitle>
                    <Badge
                      variant={
                        alerts.lowStockTotal > 0 ? 'destructive' : 'secondary'
                      }
                    >
                      {alerts.lowStockTotal} 条
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">耗材编号</TableHead>
                        <TableHead>耗材名称</TableHead>
                        <TableHead>当前库存</TableHead>
                        <TableHead>预警下限</TableHead>
                        <TableHead className="pr-4">单位</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {alerts.lowStockItems.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                          <TableCell
                            colSpan={5}
                            className="h-24 text-center text-neutral-500"
                          >
                            暂无预警
                          </TableCell>
                        </TableRow>
                      ) : (
                        alerts.lowStockItems.map((item) => (
                          <TableRow key={item.consumableCode}>
                            <TableCell className="pl-4 font-medium">
                              {item.consumableCode}
                            </TableCell>
                            <TableCell>{item.consumableName}</TableCell>
                            <TableCell>
                              <span className="font-medium text-destructive">
                                {item.currentStock}
                              </span>
                            </TableCell>
                            <TableCell>{item.minStockThreshold}</TableCell>
                            <TableCell className="pr-4">{item.unit}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="justify-between gap-3 border-t px-4 py-3">
                  <span className="text-xs text-neutral-500">
                    {alerts.lowStockTotal > alerts.lowStockItems.length
                      ? `已显示前 ${alerts.lowStockItems.length} 条，共 ${alerts.lowStockTotal} 条`
                      : ''}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/consumables?lowStock=true">查看全部</Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
