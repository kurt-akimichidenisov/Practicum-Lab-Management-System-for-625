import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import type { ApiResult, Consumable, PageResult } from '@/lib/types'
import { ConsumableFormDialog } from '@/components/consumable-form-dialog'
import { ConsumableStockInDialog } from '@/components/consumable-stock-in-dialog'
import { ConsumableStockOutDialog } from '@/components/consumable-stock-out-dialog'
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

type SortField = 'consumableCode' | 'currentStock' | 'refPrice' | 'createdAt'
type SortOrder = 'asc' | 'desc'

interface QueryState {
  keyword: string
  lowStock: boolean
  page: number
  sortField: SortField
  sortOrder: SortOrder
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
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

function DeleteConsumableDialog({
  consumable,
  onClose,
  onDeleted,
}: {
  consumable: Consumable
  onClose: () => void
  onDeleted: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    try {
      await api.delete<ApiResult<null>>(`/consumables/${consumable.id}`)
      toast.success('删除耗材成功')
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
          <AlertDialogTitle>确认删除耗材？</AlertDialogTitle>
          <AlertDialogDescription>
            即将删除耗材 {consumable.consumableCode}（{consumable.consumableName}）。若耗材已有出入库记录将无法删除，删除后不可恢复。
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

export function ConsumableLedgerPanel({ readOnly }: { readOnly: boolean }) {
  const { user } = useAuth()
  const actions = user?.actions ?? []
  const canAdd = actions.includes('add')
  const canEdit = actions.includes('edit')
  const canDelete = actions.includes('delete')
  const canStock = actions.includes('stock')
  const showActionsColumn = !readOnly && (canEdit || canDelete || canStock)
  const [searchParams] = useSearchParams()
  const initialLowStock = searchParams.get('lowStock') === 'true'

  const [filterForm, setFilterForm] = useState({
    keyword: '',
    lowStock: initialLowStock,
  })
  const [query, setQuery] = useState<QueryState>({
    keyword: '',
    lowStock: initialLowStock,
    page: 1,
    sortField: 'consumableCode',
    sortOrder: 'asc',
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [items, setItems] = useState<Consumable[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit'
    item: Consumable | null
  } | null>(null)
  const [deleteItem, setDeleteItem] = useState<Consumable | null>(null)
  const [stockInItem, setStockInItem] = useState<Consumable | null>(null)
  const [stockOutItem, setStockOutItem] = useState<Consumable | null>(null)

  useEffect(() => {
    let cancelled = false
    const fetchConsumables = async () => {
      setLoading(true)
      setError('')
      try {
        const params: Record<string, string | number | boolean> = {
          page: query.page,
          size: PAGE_SIZE,
          sortField: query.sortField,
          sortOrder: query.sortOrder,
        }
        if (query.keyword) params.keyword = query.keyword
        if (query.lowStock) params.lowStock = true

        const response = await api.get<ApiResult<PageResult<Consumable>>>(
          '/consumables',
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
        setItems(Array.isArray(pageData.list) ? pageData.list : [])
        setTotal(totalCount)
      } catch (err) {
        if (cancelled) return
        setItems([])
        setTotal(0)
        setError(err instanceof Error ? err.message : '加载失败，请稍后重试')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void fetchConsumables()
    return () => {
      cancelled = true
    }
  }, [query, reloadKey])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const columnCount = showActionsColumn ? 11 : 10

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setQuery((prev) => ({
      ...prev,
      keyword: filterForm.keyword.trim(),
      lowStock: filterForm.lowStock,
      page: 1,
    }))
  }

  const handleReset = () => {
    setFilterForm({ keyword: '', lowStock: false })
    setQuery((prev) => ({
      ...prev,
      keyword: '',
      lowStock: false,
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

  const handleFormSaved = () => {
    setFormDialog(null)
    setReloadKey((key) => key + 1)
  }

  const handleDeleted = () => {
    const shouldGoBack = items.length === 1 && query.page > 1
    setDeleteItem(null)
    if (shouldGoBack) {
      setQuery((prev) => ({ ...prev, page: prev.page - 1 }))
    }
    setReloadKey((key) => key + 1)
  }

  const handleStockSuccess = () => {
    setStockInItem(null)
    setStockOutItem(null)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-neutral-500">共 {total} 种耗材</span>
        {!readOnly && canAdd ? (
          <Button onClick={() => setFormDialog({ mode: 'create', item: null })}>
            <Plus className="size-4" />
            新增耗材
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
              <Label htmlFor="consumableKeyword">编号 / 名称</Label>
              <Input
                id="consumableKeyword"
                placeholder="耗材编号或名称关键字"
                value={filterForm.keyword}
                onChange={(event) =>
                  setFilterForm((prev) => ({ ...prev, keyword: event.target.value }))
                }
              />
            </div>
            <label
              htmlFor="lowStockOnly"
              className="flex h-9 cursor-pointer items-center gap-2 text-sm text-neutral-700"
            >
              <input
                id="lowStockOnly"
                type="checkbox"
                className="size-4 accent-neutral-900"
                checked={filterForm.lowStock}
                onChange={(event) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    lowStock: event.target.checked,
                  }))
                }
              />
              只看低库存
            </label>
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
          <CardTitle className="text-base">耗材台账</CardTitle>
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
                  label="耗材编号"
                  field="consumableCode"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                  className="pl-4"
                />
                <TableHead>名称</TableHead>
                <TableHead>规格型号</TableHead>
                <TableHead>单位</TableHead>
                <SortableHead
                  label="参考单价"
                  field="refPrice"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <SortableHead
                  label="当前库存"
                  field="currentStock"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                <TableHead>预警下限</TableHead>
                <TableHead>库存状态</TableHead>
                <TableHead>备注</TableHead>
                <SortableHead
                  label="创建时间"
                  field="createdAt"
                  sortField={query.sortField}
                  sortOrder={query.sortOrder}
                  onSort={handleSort}
                />
                {showActionsColumn ? <TableHead className="pr-4">操作</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={columnCount} className="h-24 text-center">
                    <span className="inline-flex items-center gap-2 text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      加载中…
                    </span>
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columnCount}
                    className="h-24 text-center text-neutral-500"
                  >
                    暂无符合条件的耗材
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-4 font-medium">
                      {item.consumableCode}
                    </TableCell>
                    <TableCell>{item.consumableName}</TableCell>
                    <TableCell className="max-w-[160px] truncate">
                      {item.specModel || '-'}
                    </TableCell>
                    <TableCell>{item.unit}</TableCell>
                    <TableCell>{formatMoney(item.refPrice)}</TableCell>
                    <TableCell>{item.currentStock}</TableCell>
                    <TableCell>{item.minStockThreshold}</TableCell>
                    <TableCell>
                      {item.lowStock ? (
                        <Badge variant="destructive">库存不足</Badge>
                      ) : (
                        <Badge variant="secondary">正常</Badge>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[200px] whitespace-normal">
                      {item.remark || '-'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-neutral-500">
                      {formatDateTime(item.createdAt)}
                    </TableCell>
                    {showActionsColumn ? (
                      <TableCell className="pr-4">
                        <div className="flex items-center gap-1">
                          {canStock ? (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setStockInItem(item)}
                              >
                                入库
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setStockOutItem(item)}
                              >
                                出库
                              </Button>
                            </>
                          ) : null}
                          {canEdit ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setFormDialog({ mode: 'edit', item })
                              }
                            >
                              <Pencil className="size-4" />
                              编辑
                            </Button>
                          ) : null}
                          {canDelete ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleteItem(item)}
                            >
                              <Trash2 className="size-4" />
                              删除
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    ) : null}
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
        <ConsumableFormDialog
          mode={formDialog.mode}
          consumable={formDialog.item}
          onClose={() => setFormDialog(null)}
          onSaved={handleFormSaved}
        />
      ) : null}

      {deleteItem ? (
        <DeleteConsumableDialog
          consumable={deleteItem}
          onClose={() => setDeleteItem(null)}
          onDeleted={handleDeleted}
        />
      ) : null}

      {stockInItem ? (
        <ConsumableStockInDialog
          consumable={stockInItem}
          onClose={() => setStockInItem(null)}
          onSuccess={handleStockSuccess}
        />
      ) : null}

      {stockOutItem ? (
        <ConsumableStockOutDialog
          consumable={stockOutItem}
          onClose={() => setStockOutItem(null)}
          onSuccess={handleStockSuccess}
        />
      ) : null}
    </div>
  )
}
