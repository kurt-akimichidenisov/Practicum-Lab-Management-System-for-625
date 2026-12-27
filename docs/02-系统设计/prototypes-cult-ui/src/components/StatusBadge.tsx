import { HaloBadge } from "@/components/ui/halo-badge"

const TONE: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  可用: "outline",
  在用: "default",
  闲置: "secondary",
  维修: "secondary",
  停用: "secondary",
  报废: "outline",
  借用中: "default",
  已归还: "outline",
  正常: "outline",
  盘盈: "secondary",
  盘亏: "destructive",
  损毁: "destructive",
  入库: "outline",
  领用出库: "secondary",
  正常使用: "outline",
  临近到期: "secondary",
  已满年限: "destructive",
  低库存: "destructive",
  库存正常: "outline",
  启用: "outline",
  停用账号: "secondary",
}

export function StatusBadge({
  label,
  alert = false,
}: {
  label: string
  alert?: boolean
}) {
  return (
    <HaloBadge
      variant={alert ? "destructive" : (TONE[label] ?? "outline")}
      layout={false}
      interactive={false}
      translucent={false}
      className={alert ? undefined : "halo-mono"}
    >
      {label}
    </HaloBadge>
  )
}
