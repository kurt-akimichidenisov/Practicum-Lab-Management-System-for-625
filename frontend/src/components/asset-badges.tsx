import { Badge } from '@/components/ui/badge'

export function DepreciationTipBadge({
  tip,
}: {
  tip: string | null | undefined
}) {
  if (!tip) {
    return <span className="text-neutral-400">—</span>
  }
  if (tip === '已到折旧年限') {
    return <Badge variant="destructive">{tip}</Badge>
  }
  if (tip === '即将到期') {
    return (
      <Badge className="border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-100">
        {tip}
      </Badge>
    )
  }
  return <Badge variant="outline">{tip}</Badge>
}

export function InventoryResultBadge({ result }: { result: string }) {
  if (result === '正常') {
    return <Badge variant="secondary">{result}</Badge>
  }
  if (result === '盘盈') {
    return <Badge variant="default">{result}</Badge>
  }
  if (result === '盘亏' || result === '损毁') {
    return <Badge variant="destructive">{result}</Badge>
  }
  return <Badge variant="outline">{result}</Badge>
}
