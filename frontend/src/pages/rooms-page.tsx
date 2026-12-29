import { useEffect, useState, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import type { ApiResult, LabRoom, PageResult } from '@/lib/types'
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
const EMPTY_FORM = {
  roomName: '',
  floorNo: '',
  minCapacity: '',
  status: 'all',
}
const EMPTY_QUERY = {
  roomName: '',
  floorNo: '',
  minCapacity: '',
  status: '',
  page: 1,
}

function statusVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === '可用') return 'default'
  if (status === '维修') return 'outline'
  return 'secondary'
}

export function RoomsPage() {
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [query, setQuery] = useState({ ...EMPTY_QUERY })
  const [rooms, setRooms] = useState<LabRoom[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

        const response = await api.get<ApiResult<PageResult<LabRoom>>>('/lab-rooms', {
          params,
        })
        if (cancelled) return
        const pageData = response.data.data
        setRooms(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(Number(pageData.total) || 0)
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
  }, [query])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const minCapacity = form.minCapacity.trim()
    if (minCapacity) {
      const parsed = Number(minCapacity)
      if (!Number.isInteger(parsed) || parsed < 1) {
        toast.error('最小容量必须为正整数')
        return
      }
    }
    setQuery({
      roomName: form.roomName.trim(),
      floorNo: form.floorNo.trim(),
      minCapacity,
      status: form.status === 'all' ? '' : form.status,
      page: 1,
    })
  }

  const handleReset = () => {
    setForm({ ...EMPTY_FORM })
    setQuery({ ...EMPTY_QUERY })
  }

  const handlePageChange = (page: number) => {
    setQuery((prev) => ({
      ...prev,
      page: Math.min(Math.max(page, 1), totalPages),
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">实训室管理</h1>
        <p className="mt-1 text-sm text-neutral-500">查询实训室信息与当前占用情况</p>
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
                value={form.roomName}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, roomName: event.target.value }))
                }
              />
            </div>
            <div className="flex w-28 flex-col gap-1.5">
              <Label htmlFor="floorNo">楼层</Label>
              <Input
                id="floorNo"
                placeholder="如 1"
                value={form.floorNo}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, floorNo: event.target.value }))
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
                value={form.minCapacity}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, minCapacity: event.target.value }))
                }
              />
            </div>
            <div className="flex w-32 flex-col gap-1.5">
              <Label htmlFor="status">状态</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, status: value }))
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
                <TableHead className="pl-4">编号</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>楼栋</TableHead>
                <TableHead>楼层</TableHead>
                <TableHead>容量</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="pr-4">占用说明</TableHead>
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
              ) : rooms.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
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
                      className="max-w-[260px] truncate pr-4"
                      title={room.occupancyInfo || ''}
                    >
                      {room.occupancyInfo || '-'}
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
