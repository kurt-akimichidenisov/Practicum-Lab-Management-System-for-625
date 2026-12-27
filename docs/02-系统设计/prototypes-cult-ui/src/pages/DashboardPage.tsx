import { Link } from "react-router-dom"

import { StatusBadge } from "@/components/StatusBadge"
import { AnalyticsLineChart } from "@/components/ui/analytics-chart"
import { HaloPolishedNotification } from "@/components/ui/halo-notification"
import { RollingNumber } from "@/components/ui/rolling-number"
import {
  TextureCard,
  TextureCardContent,
  TextureCardHeader,
  TextureCardTitle,
} from "@/components/ui/texture-card"
import { formatDateTime } from "@/lib/format"
import { dictName, isOverdue, overdueDays, useStore } from "@/store"

export function DashboardPage() {
  const store = useStore()
  const { session, rooms, equipment, borrows, consumables, users, logs } = store
  const role = session?.role
  const pending = borrows.filter((b) => b.borrow_status === "借用中")
  const overdue = pending.filter((b) => isOverdue(b))
  const myPending = pending.filter((b) => b.borrower_id === session?.id)
  const myOverdue = myPending.filter((b) => isOverdue(b))
  const lowStock = consumables.filter((c) => c.current_stock < c.min_stock_threshold)
  const statusCount = {
    在用: equipment.filter((e) => e.status === "在用").length,
    闲置: equipment.filter((e) => e.status === "闲置").length,
    维修: equipment.filter((e) => e.status === "维修").length,
    报废: equipment.filter((e) => e.status === "报废").length,
  }

  const kpis =
    role === "SYS_ADMIN"
      ? [
          { label: "系统用户", value: users.length, hint: `启用 ${users.filter((u) => u.status === 1).length} · 停用 ${users.filter((u) => u.status === 0).length}` },
          { label: "角色数量", value: 3, hint: "系统管理员 / 实训室管理员 / 任课教师" },
          { label: "今日操作", value: logs.length, hint: "含登录与权限调整" },
          { label: "失败日志", value: logs.filter((l) => l.oper_result === "失败").length, hint: "用于安全追溯" },
        ]
      : role === "TEACHER"
        ? [
            { label: "实训室总数", value: rooms.length, hint: `可用 ${rooms.filter((r) => r.status === "可用").length}` },
            { label: "设备总数", value: equipment.length, hint: `闲置 ${statusCount.闲置}` },
            { label: "我的待归还", value: myPending.length, hint: `超期 ${myOverdue.length}` },
            { label: "低库存耗材", value: lowStock.length, hint: "仅可查询库存" },
          ]
        : [
            { label: "实训室总数", value: rooms.length, hint: `可用 ${rooms.filter((r) => r.status === "可用").length} · 维修 ${rooms.filter((r) => r.status === "维修").length} · 停用 ${rooms.filter((r) => r.status === "停用").length}` },
            { label: "设备总数", value: equipment.length, hint: `在用 ${statusCount.在用} · 闲置 ${statusCount.闲置} · 维修 ${statusCount.维修} · 报废 ${statusCount.报废}` },
            { label: "待归还借用", value: pending.length, hint: `其中超期 ${overdue.length} 单，需尽快催还` },
            { label: "低库存耗材预警", value: lowStock.length, hint: "低于预警下限，库存 · 待补货" },
          ]

  const chartData = [
    { date: "2026-07-01", label: "borrow", value: 28 },
    { date: "2026-08-01", label: "borrow", value: 35 },
    { date: "2026-09-01", label: "borrow", value: 41 },
    { date: "2026-10-01", label: "borrow", value: 38 },
    { date: "2026-11-01", label: "borrow", value: 44 },
    { date: "2026-12-01", label: "borrow", value: pending.length + 20 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold tracking-tight">
          首页数据看板
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          集中展示本角色可见的关键指标。数据截至 2026-12-25 10:30。
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="关键指标">
        {kpis.map((kpi) => (
          <TextureCard key={kpi.label}>
            <TextureCardHeader>
              <TextureCardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</TextureCardTitle>
            </TextureCardHeader>
            <TextureCardContent>
              <p className="text-3xl font-semibold tabular-nums">
                <RollingNumber value={kpi.value} />
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{kpi.hint}</p>
            </TextureCardContent>
          </TextureCard>
        ))}
      </section>

      {role !== "SYS_ADMIN" ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <TextureCard>
            <TextureCardHeader>
              <TextureCardTitle>设备状态分布</TextureCardTitle>
            </TextureCardHeader>
            <TextureCardContent className="space-y-3">
              {Object.entries(statusCount).map(([label, count]) => (
                <div key={label} className="grid grid-cols-[3.5rem_minmax(0,1fr)_7.5rem] items-center gap-3 text-sm">
                  <span>{label}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-foreground" style={{ width: `${(count / equipment.length) * 100}%` }} />
                  </div>
                  <span className="text-right tabular-nums whitespace-nowrap text-muted-foreground">
                    {count} 台 · {((count / equipment.length) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
              <figure className="pt-2">
                <figcaption className="mb-2 text-sm text-muted-foreground">近半年借用次数</figcaption>
                <AnalyticsLineChart
                  data={chartData}
                  valueLabel="次"
                  height={180}
                  pinnedIndices={[]}
                  gradientStops={[
                    { offset: "0%", color: "#171717" },
                    { offset: "100%", color: "#737373" },
                  ]}
                  dotColors={["#171717", "#404040", "#525252", "#737373", "#a3a3a3", "#171717"]}
                />
                <p className="mt-1 flex justify-between px-2 text-xs text-muted-foreground">
                  <span>2026-07</span><span>2026-08</span><span>2026-09</span><span>2026-10</span><span>2026-11</span><span>2026-12</span>
                </p>
              </figure>
            </TextureCardContent>
          </TextureCard>

          <div className="space-y-4">
            <TextureCard>
              <TextureCardHeader className="flex flex-row items-center justify-between">
                <TextureCardTitle>超期借用提醒</TextureCardTitle>
                <StatusBadge label={`${role === "TEACHER" ? myOverdue.length : overdue.length} 单`} alert />
              </TextureCardHeader>
              <TextureCardContent className="space-y-3">
                {(role === "TEACHER" ? myOverdue : overdue).slice(0, 4).map((item) => {
                  const eq = equipment.find((e) => e.id === item.equipment_id)
                  return (
                    <div key={item.id} className="rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium">{eq?.equipment_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.borrow_no} · 借用 {formatDateTime(item.borrow_time)}
                          </p>
                        </div>
                        <StatusBadge label={`已超期 ${overdueDays(item)} 天`} alert />
                      </div>
                    </div>
                  )
                })}
                <p className="text-xs text-muted-foreground">
                  超期 = 借用中 且 due_time &lt; 当前时间，查询时实时计算。
                </p>
                <Link className="text-sm underline" to="/borrows">
                  查看全部
                </Link>
              </TextureCardContent>
            </TextureCard>

            <TextureCard>
              <TextureCardHeader>
                <TextureCardTitle>低库存耗材预警</TextureCardTitle>
              </TextureCardHeader>
              <TextureCardContent className="space-y-3">
                {lowStock.slice(0, 4).map((item) => (
                  <div key={item.id}>
                    <div className="flex justify-between text-sm">
                      <span>{item.consumable_name}</span>
                      <span className="tabular-nums">
                        {item.current_stock} / {item.min_stock_threshold} {item.unit}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-warning"
                        style={{ width: `${Math.min(100, (item.current_stock / item.min_stock_threshold) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {role === "LAB_ADMIN" ? (
                  <Link className="text-sm underline" to="/consumables">
                    去补货
                  </Link>
                ) : null}
              </TextureCardContent>
            </TextureCard>
          </div>
        </div>
      ) : (
        <TextureCard>
          <TextureCardHeader>
            <TextureCardTitle>最近操作日志</TextureCardTitle>
          </TextureCardHeader>
          <TextureCardContent className="space-y-3">
            {logs.slice(0, 6).map((log) => (
              <HaloPolishedNotification
                key={log.id}
                title={`${log.operator_name} · ${log.oper_type}`}
                description={`${log.oper_content} · ${log.oper_time}`}
                rimVariant={log.oper_result === "失败" ? "destructive" : "default"}
              />
            ))}
          </TextureCardContent>
        </TextureCard>
      )}

      <p className="sr-only">
        设备类别示例：{dictName(store.dicts, "equipment_category", "computer")}
      </p>
    </div>
  )
}
