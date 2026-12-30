import { useEffect, useState } from 'react'
import {
  Loader2,
  Pencil,
  Plus,
  Power,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import type { ApiResult, DictItem, SysDictUpdatePayload } from '@/lib/types'
import { DictFormDialog } from '@/components/dict-form-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export function DictManagementPanel() {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')

  const [items, setItems] = useState<DictItem[]>([])
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    item: DictItem | null
  } | null>(null)
  const [statusUpdatingId, setStatusUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const fetchDicts = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get<ApiResult<DictItem[]>>('/sys/dicts')
        if (cancelled) return
        setItems(Array.isArray(response.data.data) ? response.data.data : [])
      } catch (err) {
        if (cancelled) return
        setItems([])
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchDicts()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const dictTypes = Array.from(new Set(items.map((item) => item.dictType))).sort()
  const filteredItems =
    typeFilter === 'all'
      ? items
      : items.filter((item) => item.dictType === typeFilter)

  const handleSaved = (created: boolean) => {
    setFormDialog(null)
    if (created) {
      setTypeFilter('all')
    }
    setReloadKey((key) => key + 1)
  }

  const handleToggleStatus = async (item: DictItem) => {
    if (statusUpdatingId !== null) return
    setStatusUpdatingId(item.id)
    try {
      const payload: SysDictUpdatePayload = { status: item.status === 1 ? 0 : 1 }
      await api.put<ApiResult<DictItem>>(`/sys/dicts/${item.id}`, payload)
      toast.success(item.status === 1 ? '字典项已停用' : '字典项已启用')
      setReloadKey((key) => key + 1)
    } catch {
      // 后端错误提示已由请求拦截器通过 sonner 显示
    } finally {
      setStatusUpdatingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">数据字典</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            维护设备类别、资产类别等字典项，可按类型筛选
          </p>
        </div>
        {canAdd ? (
          <Button onClick={() => setFormDialog({ mode: 'create', item: null })}>
            <Plus className="size-4" />
            新增字典项
          </Button>
        ) : null}
      </div>

      <Card className="py-0">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex w-56 flex-col gap-1.5">
              <span className="text-sm font-medium">字典类型</span>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger id="dictTypeFilter" className="w-full">
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  {dictTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span className="pb-2 text-sm text-neutral-500">
              共 {filteredItems.length} 条
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
          <CardTitle className="text-base">字典列表</CardTitle>
          <span className="text-sm text-neutral-500">共 {filteredItems.length} 条</span>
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
                <TableHead className="pl-4">类型</TableHead>
                <TableHead>编码</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>备注</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="pr-4">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的字典项
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => {
                  const updating = statusUpdatingId === item.id
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="pl-4 font-medium">{item.dictType}</TableCell>
                      <TableCell>{item.dictCode}</TableCell>
                      <TableCell>{item.dictName}</TableCell>
                      <TableCell>{item.sortOrder}</TableCell>
                      <TableCell>
                        {item.status === 1 ? (
                          <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                            启用
                          </Badge>
                        ) : (
                          <Badge variant="destructive">停用</Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[220px] whitespace-normal">
                        {item.remark || '-'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-neutral-500">
                        {formatDateTime(item.createdAt)}
                      </TableCell>
                      <TableCell className="pr-4">
                        {canEdit ? (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setFormDialog({ mode: 'edit', item })}
                            >
                              <Pencil className="size-4" />
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className={
                                item.status === 1
                                  ? 'text-destructive hover:bg-destructive/10 hover:text-destructive'
                                  : 'text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
                              }
                              disabled={updating}
                              onClick={() => void handleToggleStatus(item)}
                            >
                              {updating ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <Power className="size-4" />
                              )}
                              {item.status === 1 ? '停用' : '启用'}
                            </Button>
                          </div>
                        ) : (
                          <span className="text-neutral-400">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {formDialog ? (
        <DictFormDialog
          mode={formDialog.mode}
          item={formDialog.item}
          onClose={() => setFormDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  )
}
