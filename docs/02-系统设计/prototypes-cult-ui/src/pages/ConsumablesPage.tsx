import { useMemo, useState } from "react"

import { Pager, paginate } from "@/components/Pager"
import { StatusBadge } from "@/components/StatusBadge"
import { HaloField, HaloFieldContent, HaloFieldLabel } from "@/components/ui/halo-field"
import { HaloInput, HaloTextarea } from "@/components/ui/halo-input"
import { HaloSearchInput } from "@/components/ui/halo-search"
import {
  HaloSelect,
  HaloSelectContent,
  HaloSelectItem,
  HaloSelectTrigger,
  HaloSelectValue,
} from "@/components/ui/halo-select"
import { HaloSegmented } from "@/components/ui/halo-segmented"
import { showPolishedToast } from "@/components/ui/halo-toast"
import { SidePanel } from "@/components/ui/side-panel"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TextureButton } from "@/components/ui/texture-button"
import type { Consumable, StockType } from "@/data/types"
import { formatMoney } from "@/lib/format"
import { useStore } from "@/store"

export function ConsumablesPage() {
  const { session, consumables, stockRecords, users, stockMove } = useStore()
  const canWrite = session?.role === "LAB_ADMIN"
  const [keyword, setKeyword] = useState("")
  const [onlyLow, setOnlyLow] = useState(false)
  const [page, setPage] = useState(1)
  const [panelOpen, setPanelOpen] = useState(true)
  const [selected, setSelected] = useState<Consumable | null>(consumables[0] ?? null)
  const [type, setType] = useState<StockType>("入库")
  const [qty, setQty] = useState(1)
  const [price, setPrice] = useState(consumables[0]?.ref_price ?? 1)
  const [recipient, setRecipient] = useState(String(users.find((u) => u.role === "TEACHER")?.id ?? 3))
  const [remark, setRemark] = useState("")

  const low = consumables.filter((c) => c.current_stock < c.min_stock_threshold)
  const filtered = useMemo(() => consumables.filter((c) => {
    if (onlyLow && c.current_stock >= c.min_stock_threshold) return false
    if (keyword && !`${c.consumable_code}${c.consumable_name}${c.spec_model}`.includes(keyword)) return false
    return true
  }), [consumables, keyword, onlyLow])
  const rows = paginate(filtered, page, 10)
  const myRecords = stockRecords.filter((r) => session?.role !== "TEACHER" || r.recipient_id === session.id)
  const monthOut = stockRecords.filter((r) => r.record_type === "领用出库" && r.record_time.startsWith("2026-12"))
  const monthQty = monthOut.reduce((s, r) => s + r.quantity, 0)
  const monthAmt = monthOut.reduce((s, r) => s + r.total_amount, 0)

  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">耗材台账与出入库</h1>
        <p className="mt-1 text-sm text-muted-foreground">维护耗材台账与实时库存。登记入库与领用出库，库存低于下限自动预警。</p>
      </div>

      {low.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-card px-4 py-3" role="status">
          <p className="text-sm">低库存预警：当前有 {low.length} 项耗材库存低于预警下限</p>
          <button type="button" className="text-sm underline" onClick={() => setOnlyLow(true)}>仅看低库存</button>
        </div>
      ) : null}

      {canWrite ? (
        <div className="rounded-xl border bg-card p-4">
          <p className="mb-3 text-sm font-medium">月度领用统计 · 2026-12</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <p>本月领用数量 <span className="font-semibold tabular-nums">{monthQty}</span></p>
            <p>本月领用金额 <span className="font-semibold tabular-nums">{formatMoney(monthAmt)}</span></p>
            <p>本月入库金额 <span className="font-semibold tabular-nums">{formatMoney(stockRecords.filter((r) => r.record_type === "入库" && r.record_time.startsWith("2026-12")).reduce((s, r) => s + r.total_amount, 0))}</span></p>
          </div>
        </div>
      ) : null}

      <search>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setPage(1) }}>
          <div className="min-w-56 flex-1">
            <label className="mb-1 block text-sm" htmlFor="cs-q">关键词</label>
            <HaloSearchInput id="cs-q" value={keyword} placeholder="编号 / 名称 / 规格" onChange={(e) => setKeyword(e.target.value)} onClear={() => setKeyword("")} />
          </div>
          <TextureButton type="submit" size="sm">查询</TextureButton>
          {canWrite ? (
            <>
              <TextureButton type="button" size="sm" onClick={() => { setType("入库"); setPanelOpen(true) }}>耗材入库</TextureButton>
              <TextureButton type="button" size="sm" variant="secondary" onClick={() => { setType("领用出库"); setPanelOpen(true) }}>领用出库</TextureButton>
            </>
          ) : null}
        </form>
      </search>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="耗材台账">
          <Table>
            <caption className="sr-only">耗材台账</caption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">耗材编号</TableHead>
                <TableHead scope="col">名称规格</TableHead>
                <TableHead scope="col">单位</TableHead>
                <TableHead scope="col">参考单价</TableHead>
                <TableHead scope="col">当前库存 / 预警下限</TableHead>
                <TableHead scope="col">预警状态</TableHead>
                <TableHead scope="col">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((item) => {
                const warn = item.current_stock < item.min_stock_threshold
                return (
                  <TableRow key={item.id}>
                    <TableCell>{item.consumable_code}</TableCell>
                    <TableCell>
                      <div>{item.consumable_name}</div>
                      <div className="text-xs text-muted-foreground">{item.spec_model}</div>
                    </TableCell>
                    <TableCell>{item.unit}</TableCell>
                    <TableCell>{formatMoney(item.ref_price)}</TableCell>
                    <TableCell className="tabular-nums">{item.current_stock} / {item.min_stock_threshold}</TableCell>
                    <TableCell><StatusBadge label={warn ? "低库存" : "库存正常"} alert={warn} /></TableCell>
                    <TableCell>
                      {canWrite ? (
                        <button type="button" className="text-sm underline" onClick={() => { setSelected(item); setPrice(item.ref_price); setPanelOpen(true) }}>出入库</button>
                      ) : "—"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        {canWrite ? (
          <SidePanel
            panelOpen={panelOpen}
            handlePanelOpen={() => setPanelOpen((v) => !v)}
            className="w-[300px] rounded-xl border bg-card text-foreground md:w-[340px]"
            renderButton={(toggle) => (
              <div className="flex w-full items-center justify-between gap-2 pr-3">
                <p className="text-sm font-medium">耗材入库 / 领用出库</p>
                <TextureButton type="button" variant="secondary" size="sm" onClick={toggle}>{panelOpen ? "收起" : "展开"}</TextureButton>
              </div>
            )}
          >
            <form className="grid gap-3 px-4 pb-4" onSubmit={(e) => {
              e.preventDefault()
              if (!selected) return
              const err = stockMove(selected.id, type, qty, price, Number(recipient), remark)
              if (err) showPolishedToast({ title: "登记失败", description: err, rimVariant: "destructive" })
              else showPolishedToast({ title: "出入库已登记", description: `当前库存已更新` })
            }}>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">出入库类型 *</legend>
                <HaloSegmented value={type} onValueChange={(v) => setType(v as StockType)} items={[{ value: "入库", label: "入库" }, { value: "领用出库", label: "领用出库" }]} />
              </fieldset>
              <HaloField>
                <HaloFieldLabel htmlFor="cs-item">耗材 *</HaloFieldLabel>
                <HaloFieldContent>
                  <HaloSelect value={String(selected?.id ?? "")} onValueChange={(v) => {
                    const item = consumables.find((c) => c.id === Number(v)) ?? null
                    setSelected(item)
                    if (item) setPrice(item.ref_price)
                  }}>
                    <HaloSelectTrigger id="cs-item"><HaloSelectValue>{selected ? `${selected.consumable_code} · ${selected.consumable_name}` : "请选择耗材"}</HaloSelectValue></HaloSelectTrigger>
                    <HaloSelectContent>
                      {consumables.map((c, index) => <HaloSelectItem key={c.id} value={String(c.id)} index={index}>{c.consumable_code} · {c.consumable_name}</HaloSelectItem>)}
                    </HaloSelectContent>
                  </HaloSelect>
                </HaloFieldContent>
              </HaloField>
              {selected ? <p className="text-xs text-muted-foreground">当前库存 {selected.current_stock} {selected.unit} · 预警下限 {selected.min_stock_threshold}</p> : null}
              <HaloField>
                <HaloFieldLabel htmlFor="qty">数量 *</HaloFieldLabel>
                <HaloFieldContent><HaloInput id="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></HaloFieldContent>
              </HaloField>
              <HaloField>
                <HaloFieldLabel htmlFor="price">单价 *</HaloFieldLabel>
                <HaloFieldContent><HaloInput id="price" type="number" min={0.01} step="0.01" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></HaloFieldContent>
              </HaloField>
              {type === "领用出库" ? (
                <HaloField>
                  <HaloFieldLabel htmlFor="recipient">领用人 *</HaloFieldLabel>
                  <HaloFieldContent>
                    <HaloSelect value={recipient} onValueChange={(v) => setRecipient(String(v))}>
                      <HaloSelectTrigger id="recipient"><HaloSelectValue>{users.find((u) => String(u.id) === recipient)?.real_name ?? "请选择领用人"}</HaloSelectValue></HaloSelectTrigger>
                      <HaloSelectContent>
                        {users.filter((u) => u.role === "TEACHER" && u.status === 1).map((u, index) => (
                          <HaloSelectItem key={u.id} value={String(u.id)} index={index}>{u.real_name} · {u.department}</HaloSelectItem>
                        ))}
                      </HaloSelectContent>
                    </HaloSelect>
                  </HaloFieldContent>
                </HaloField>
              ) : null}
              <p className="text-sm">总金额 {formatMoney(qty * price)}（前端仅预览，原型内按数量 × 单价计算）</p>
              <HaloField>
                <HaloFieldLabel htmlFor="cs-remark">用途备注</HaloFieldLabel>
                <HaloFieldContent><HaloTextarea id="cs-remark" value={remark} onChange={(e) => setRemark(e.target.value)} /></HaloFieldContent>
              </HaloField>
              <TextureButton type="submit">确认{type === "入库" ? "入库" : "出库"}</TextureButton>
            </form>
          </SidePanel>
        ) : null}
      </div>
      <Pager total={filtered.length} page={page} pageSize={10} onPage={setPage} />

      <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="出入库明细">
        <Table>
          <caption className="px-3 py-2 text-left text-sm font-medium">{session?.role === "TEACHER" ? "我的领用记录" : "出入库明细"}</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">单号</TableHead>
              <TableHead scope="col">耗材</TableHead>
              <TableHead scope="col">类型</TableHead>
              <TableHead scope="col">数量</TableHead>
              <TableHead scope="col">金额</TableHead>
              <TableHead scope="col">时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {myRecords.slice(0, 8).map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.record_no}</TableCell>
                <TableCell>{consumables.find((c) => c.id === r.consumable_id)?.consumable_name}</TableCell>
                <TableCell><StatusBadge label={r.record_type} /></TableCell>
                <TableCell>{r.quantity}</TableCell>
                <TableCell>{formatMoney(r.total_amount)}</TableCell>
                <TableCell>{r.record_time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
