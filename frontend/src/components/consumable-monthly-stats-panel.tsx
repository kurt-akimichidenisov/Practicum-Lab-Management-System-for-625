import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, Search } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type { ApiResult, ConsumableMonthlyStat } from '@/lib/types'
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

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
}

export function ConsumableMonthlyStatsPanel() {
  const [yearInput, setYearInput] = useState(() =>
    String(new Date().getFullYear()),
  )
  const [queryYear, setQueryYear] = useState(() => new Date().getFullYear())
  const [reloadKey, setReloadKey] = useState(0)
  const [stats, setStats] = useState<ConsumableMonthlyStat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const fetchStats = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get<ApiResult<ConsumableMonthlyStat[]>>(
          '/consumables/monthly-stats',
          { params: { year: queryYear } },
        )
        if (cancelled) return
        const list = Array.isArray(response.data.data) ? response.data.data : []
        setStats([...list].sort((a, b) => a.month - b.month))
      } catch (err) {
        if (cancelled) return
        setStats([])
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchStats()
    return () => {
      cancelled = true
    }
  }, [queryYear, reloadKey])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const yearText = yearInput.trim()
    if (!/^\d{4}$/.test(yearText)) {
      toast.error('请输入四位年份')
      return
    }
    const year = Number(yearText)
    if (year < 1000 || year > 9999) {
      toast.error('请输入1000到9999之间的年份')
      return
    }
    setQueryYear(year)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">按月统计</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            按月份汇总领用数量、领用金额和入库金额，无数据的月份显示为 0
          </p>
        </div>
      </div>

      <Card className="py-0">
        <CardContent className="p-4">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={handleSearch}
            noValidate
          >
            <div className="flex w-36 flex-col gap-1.5">
              <Label htmlFor="monthlyStatsYear">年份</Label>
              <Input
                id="monthlyStatsYear"
                type="number"
                min={1000}
                max={9999}
                step="1"
                value={yearInput}
                placeholder="如 2026"
                onChange={(event) => setYearInput(event.target.value)}
              />
            </div>
            <Button type="submit">
              <Search className="size-4" />
              查询
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
          <CardTitle className="text-base">{queryYear} 年按月统计</CardTitle>
          {loading ? (
            <span className="inline-flex items-center gap-2 text-sm text-neutral-500">
              <Loader2 className="size-4 animate-spin" />
              加载中…
            </span>
          ) : null}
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
          {!loading && !error && stats.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">暂无统计数据</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">月份</TableHead>
                  <TableHead className="text-right">领用数量</TableHead>
                  <TableHead className="text-right">领用金额（元）</TableHead>
                  <TableHead className="pr-4 text-right">入库金额（元）</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && stats.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-neutral-500">
                      正在加载…
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.map((item) => (
                    <TableRow key={item.month}>
                      <TableCell className="pl-4">{item.month} 月</TableCell>
                      <TableCell className="text-right">
                        {item.outboundQuantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatMoney(item.outboundAmount)}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        {formatMoney(item.inboundAmount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
