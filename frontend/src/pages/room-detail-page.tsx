import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import type { ApiResult, LabRoomDetail } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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

function roomStatusVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === '可用') return 'default'
  if (status === '维修') return 'outline'
  return 'secondary'
}

function deviceStatusVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === '在用') return 'default'
  if (status === '维修') return 'outline'
  return 'secondary'
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export function RoomDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [room, setRoom] = useState<LabRoomDetail | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [error, setError] = useState(() => (id ? '' : '实训室不存在'))

  useEffect(() => {
    if (!id) return
    let cancelled = false

    api
      .get<ApiResult<LabRoomDetail>>(`/lab-rooms/${id}`)
      .then((response) => {
        if (cancelled) return
        setRoom(response.data.data)
      })
      .catch((err) => {
        if (cancelled) return
        setRoom(null)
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" aria-label="返回实训室列表">
            <Link to="/rooms">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {room ? room.roomName : '实训室详情'}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-500">
              实训室基本信息、占用说明与设备列表
            </p>
          </div>
        </div>
        {room ? (
          <Badge variant={roomStatusVariant(room.status)}>{room.status}</Badge>
        ) : null}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-flex items-center gap-2 text-neutral-500">
            <Loader2 className="size-5 animate-spin" />
            加载中…
          </span>
        </div>
      ) : error || !room ? (
        <Card className="py-0">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div
              role="alert"
              className="w-full max-w-md rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error || '实训室不存在'}
            </div>
            <Button asChild variant="outline">
              <Link to="/rooms">返回实训室列表</Link>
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
                  <dt className="text-xs text-neutral-500">实训室编号</dt>
                  <dd className="mt-1 text-sm font-medium">{room.roomCode}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">实训室名称</dt>
                  <dd className="mt-1 text-sm font-medium">{room.roomName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">所在楼栋</dt>
                  <dd className="mt-1 text-sm">{room.building || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">所在楼层</dt>
                  <dd className="mt-1 text-sm">{room.floorNo}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">容纳人数</dt>
                  <dd className="mt-1 text-sm">{room.capacity}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">状态</dt>
                  <dd className="mt-1">
                    <Badge variant={roomStatusVariant(room.status)}>{room.status}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">创建时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(room.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">更新时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(room.updatedAt)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="py-0">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-base">占用说明</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4 text-sm">
              <p className="whitespace-pre-wrap">{room.occupancyInfo || '暂无占用说明'}</p>
              {room.remark ? (
                <p className="text-neutral-500">备注：{room.remark}</p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">设备列表</CardTitle>
              <span className="text-sm text-neutral-500">
                共 {room.devices.length} 台
              </span>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">设备编号</TableHead>
                    <TableHead>设备名称</TableHead>
                    <TableHead className="pr-4">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {room.devices.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="h-24 text-center text-neutral-500"
                      >
                        该实训室暂无设备
                      </TableCell>
                    </TableRow>
                  ) : (
                    room.devices.map((device) => (
                      <TableRow key={device.equipmentCode}>
                        <TableCell className="pl-4 font-medium">
                          {device.equipmentCode}
                        </TableCell>
                        <TableCell>{device.equipmentName}</TableCell>
                        <TableCell className="pr-4">
                          <Badge variant={deviceStatusVariant(device.status)}>
                            {device.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
