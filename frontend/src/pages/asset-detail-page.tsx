import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import type { ApiResult, FixedAssetDetail } from '@/lib/types'
import {
  DepreciationTipBadge,
  InventoryResultBadge,
} from '@/components/asset-badges'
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

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0.00'
  return Number(value).toFixed(2)
}

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [asset, setAsset] = useState<FixedAssetDetail | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [error, setError] = useState(() => (id ? '' : '资产不存在'))

  useEffect(() => {
    if (!id) return
    let cancelled = false
    api
      .get<ApiResult<FixedAssetDetail>>(`/fixed-assets/${id}`)
      .then((response) => {
        if (cancelled) return
        setAsset(response.data.data)
      })
      .catch((err) => {
        if (cancelled) return
        setAsset(null)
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

  const inventories = asset && Array.isArray(asset.inventories) ? asset.inventories : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" aria-label="返回资产列表">
            <Link to="/assets">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {asset ? asset.assetName : '资产详情'}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-500">
              资产基本信息、折旧信息与盘点记录
            </p>
          </div>
        </div>
        {asset ? <DepreciationTipBadge tip={asset.depreciationTip} /> : null}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-flex items-center gap-2 text-neutral-500">
            <Loader2 className="size-5 animate-spin" />
            加载中…
          </span>
        </div>
      ) : error || !asset ? (
        <Card className="py-0">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div
              role="alert"
              className="w-full max-w-md rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error || '资产不存在'}
            </div>
            <Button asChild variant="outline">
              <Link to="/assets">返回资产列表</Link>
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
                  <dt className="text-xs text-neutral-500">资产编号</dt>
                  <dd className="mt-1 text-sm font-medium">{asset.assetCode}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">资产名称</dt>
                  <dd className="mt-1 text-sm font-medium">{asset.assetName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">资产类别</dt>
                  <dd className="mt-1 text-sm">
                    {asset.categoryName || asset.assetCategory}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">使用部门</dt>
                  <dd className="mt-1 text-sm">{asset.department}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">购置日期</dt>
                  <dd className="mt-1 text-sm">{asset.purchaseDate}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">购置年份</dt>
                  <dd className="mt-1 text-sm">{asset.purchaseYear}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">原值（元）</dt>
                  <dd className="mt-1 text-sm">{formatMoney(asset.originalValue)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">预计使用年限（年）</dt>
                  <dd className="mt-1 text-sm">{asset.usefulLifeYears}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">存放实训室</dt>
                  <dd className="mt-1 text-sm">{asset.roomName || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">创建时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(asset.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">更新时间</dt>
                  <dd className="mt-1 text-sm">{formatDateTime(asset.updatedAt)}</dd>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <dt className="text-xs text-neutral-500">备注</dt>
                  <dd className="mt-1 text-sm">{asset.remark || '-'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="py-0">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-base">折旧信息</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-neutral-500">已使用年数</dt>
                  <dd className="mt-1 text-sm font-medium">{asset.usedYears} 年</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">剩余价值（元）</dt>
                  <dd className="mt-1 text-sm">{formatMoney(asset.remainingValue)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">折旧提示</dt>
                  <dd className="mt-1">
                    <DepreciationTipBadge tip={asset.depreciationTip} />
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-xs text-neutral-500">
                按直线法根据购置日期和使用年限实时计算，不保存到数据库。
              </p>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-4 py-3">
              <CardTitle className="text-base">盘点记录</CardTitle>
              <span className="text-sm text-neutral-500">共 {inventories.length} 条</span>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">盘点单号</TableHead>
                    <TableHead>盘点日期</TableHead>
                    <TableHead>盘点结果</TableHead>
                    <TableHead>盘点人</TableHead>
                    <TableHead className="pr-4">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventories.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-neutral-500"
                      >
                        暂无盘点记录
                      </TableCell>
                    </TableRow>
                  ) : (
                    inventories.map((inventory) => (
                      <TableRow key={inventory.id}>
                        <TableCell className="whitespace-nowrap pl-4 font-medium">
                          {inventory.inventoryNo}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-neutral-600">
                          {inventory.inventoryDate}
                        </TableCell>
                        <TableCell>
                          <InventoryResultBadge result={inventory.inventoryResult} />
                        </TableCell>
                        <TableCell>{inventory.inspectorName || '-'}</TableCell>
                        <TableCell className="max-w-[320px] whitespace-normal pr-4">
                          {inventory.remark || '-'}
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
