import { useMemo, useState } from "react"

import { Modal } from "@/components/Modal"
import { NativeSelect } from "@/components/NativeSelect"
import { Pager, paginate } from "@/components/Pager"
import { StatusBadge } from "@/components/StatusBadge"
import { DirectionAwareTabs } from "@/components/ui/direction-aware-tabs"
import { HaloField, HaloFieldContent, HaloFieldLabel } from "@/components/ui/halo-field"
import { HaloInput, HaloTextarea } from "@/components/ui/halo-input"
import { HaloSegmented } from "@/components/ui/halo-segmented"
import { showPolishedToast } from "@/components/ui/halo-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TextureButton } from "@/components/ui/texture-button"
import type { FixedAsset, InventoryResult } from "@/data/types"
import { formatMoney } from "@/lib/format"
import { depreciationHint, dictName, useStore } from "@/store"

export function AssetsPage() {
  const { assets, inventories, dicts, rooms, saveAsset, addInventory } = useStore()
  const [page, setPage] = useState(1)
  const [invPage, setInvPage] = useState(1)
  const [assetOpen, setAssetOpen] = useState(false)
  const [invOpen, setInvOpen] = useState(false)
  const [draft, setDraft] = useState<Omit<FixedAsset, "id">>({
    asset_code: "",
    asset_name: "",
    asset_category: "computer",
    purchase_date: "2026-12-01",
    department: "实训中心",
    original_value: 1000,
    useful_life_years: 5,
    room_id: rooms[0]?.id ?? null,
    remark: "",
  })
  const [invAsset, setInvAsset] = useState(String(assets[0]?.id ?? 1))
  const [invResult, setInvResult] = useState<InventoryResult>("正常")
  const [invRemark, setInvRemark] = useState("")

  const cats = dicts.filter((d) => d.dict_type === "asset_category")
  const catStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const asset of assets) map.set(asset.asset_category, (map.get(asset.asset_category) ?? 0) + 1)
    return [...map.entries()]
  }, [assets])
  const yearStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const asset of assets) {
      const year = asset.purchase_date.slice(0, 4)
      map.set(year, (map.get(year) ?? 0) + 1)
    }
    return [...map.entries()].sort()
  }, [assets])
  const deptStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const asset of assets) map.set(asset.department, (map.get(asset.department) ?? 0) + 1)
    return [...map.entries()]
  }, [assets])
  const resultStats = useMemo(() => {
    const labels: InventoryResult[] = ["正常", "盘盈", "盘亏", "损毁"]
    return labels.map((label) => ({ label, count: inventories.filter((i) => i.inventory_result === label).length }))
  }, [inventories])

  const assetRows = paginate(assets, page, 10)
  const invRows = paginate(inventories, invPage, 10)

  const cards = (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { title: "按资产类别", data: catStats.map(([k, v]) => [dictName(dicts, "asset_category", k), v] as const) },
          { title: "按购置年份", data: yearStats },
          { title: "按使用部门", data: deptStats },
        ].map((block) => (
          <div key={block.title} className="rounded-xl border bg-card p-4">
            <p className="mb-3 text-sm font-medium">{block.title}</p>
            <ul className="space-y-2">
              {block.data.map(([label, count]) => (
                <li key={String(label)} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm">
                  <span className="truncate">{label}</span>
                  <div className="h-2 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-foreground" style={{ width: `${(Number(count) / assets.length) * 100}%` }} />
                  </div>
                  <span className="text-right tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <TextureButton type="button" size="sm" onClick={() => setAssetOpen(true)}>新增资产卡片</TextureButton>
      </div>
      <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="固定资产卡片">
        <Table>
          <caption className="sr-only">固定资产卡片</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">资产编号</TableHead>
              <TableHead scope="col">资产名称</TableHead>
              <TableHead scope="col">资产类别</TableHead>
              <TableHead scope="col">购置日期</TableHead>
              <TableHead scope="col">购置年份</TableHead>
              <TableHead scope="col">使用部门</TableHead>
              <TableHead scope="col">原值（元）</TableHead>
              <TableHead scope="col">使用年限</TableHead>
              <TableHead scope="col">折旧提示</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assetRows.map((asset) => (
              <TableRow key={asset.id}>
                <TableCell>{asset.asset_code}</TableCell>
                <TableCell>{asset.asset_name}</TableCell>
                <TableCell>{dictName(dicts, "asset_category", asset.asset_category)}</TableCell>
                <TableCell>{asset.purchase_date}</TableCell>
                <TableCell>{asset.purchase_date.slice(0, 4)}</TableCell>
                <TableCell>{asset.department}</TableCell>
                <TableCell>{formatMoney(asset.original_value)}</TableCell>
                <TableCell>{asset.useful_life_years} 年</TableCell>
                <TableCell><StatusBadge label={depreciationHint(asset)} alert={depreciationHint(asset) === "已满年限"} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">折旧提示按 purchase_date + useful_life_years 与当前日期实时计算，不落库。</p>
      <Pager total={assets.length} page={page} pageSize={10} onPage={setPage} />
    </div>
  )

  const inventory = (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <p className="mb-3 text-sm font-medium">本次盘点结果分布 · INV-202612</p>
        <ul className="space-y-2">
          {resultStats.map((item) => (
            <li key={item.label} className="grid grid-cols-[4rem_minmax(0,1fr)_8rem] items-center gap-2 text-sm">
              <span>{item.label}</span>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-full rounded-full bg-foreground" style={{ width: `${(item.count / inventories.length) * 100}%` }} />
              </div>
              <span className="tabular-nums whitespace-nowrap">{item.count} 项 · {((item.count / inventories.length) * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex justify-end">
        <TextureButton type="button" size="sm" onClick={() => setInvOpen(true)}>录入盘点记录</TextureButton>
      </div>
      <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="定期盘点记录">
        <Table>
          <caption className="sr-only">定期盘点记录</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">盘点单号</TableHead>
              <TableHead scope="col">资产名称</TableHead>
              <TableHead scope="col">盘点日期</TableHead>
              <TableHead scope="col">盘点结果</TableHead>
              <TableHead scope="col">盘点人</TableHead>
              <TableHead scope="col">差异说明</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invRows.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.inventory_no}</TableCell>
                <TableCell>{assets.find((a) => a.id === item.asset_id)?.asset_name}</TableCell>
                <TableCell>{item.inventory_date}</TableCell>
                <TableCell><StatusBadge label={item.inventory_result} alert={item.inventory_result === "盘亏" || item.inventory_result === "损毁"} /></TableCell>
                <TableCell>{item.inspector_name}</TableCell>
                <TableCell>{item.remark || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager total={inventories.length} page={invPage} pageSize={10} onPage={setInvPage} />
    </div>
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">固定资产与盘点管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">维护固定资产卡片与统计，使用同一页 Tab 切换定期盘点记录。</p>
      </div>
      <DirectionAwareTabs
        rounded="rounded-full"
        roundedInner="rounded-full"
        tabs={[
          { id: 0, label: "资产卡片与统计", content: cards },
          { id: 1, label: "定期盘点记录", content: inventory },
        ]}
      />

      <Modal open={assetOpen} title="新增资产卡片" onClose={() => setAssetOpen(false)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setAssetOpen(false)}>取消</TextureButton>
          <TextureButton type="submit" form="asset-form">保存</TextureButton>
        </>
      }>
        <form id="asset-form" className="grid gap-3" onSubmit={(e) => {
          e.preventDefault()
          const err = saveAsset(draft)
          if (err) showPolishedToast({ title: "保存失败", description: err, rimVariant: "destructive" })
          else { setAssetOpen(false); showPolishedToast({ title: "资产卡片已保存" }) }
        }}>
          <HaloField>
            <HaloFieldLabel htmlFor="asset_code">资产编号 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="asset_code" required value={draft.asset_code} onChange={(e) => setDraft({ ...draft, asset_code: e.target.value })} /></HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="asset_name">资产名称 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="asset_name" required value={draft.asset_name} onChange={(e) => setDraft({ ...draft, asset_name: e.target.value })} /></HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="asset_cat">资产类别</HaloFieldLabel>
            <HaloFieldContent>
              <NativeSelect id="asset_cat" value={draft.asset_category} onChange={(e) => setDraft({ ...draft, asset_category: e.target.value })}>
                {cats.map((c) => <option key={c.id} value={c.dict_code}>{c.dict_name}</option>)}
              </NativeSelect>
            </HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="purchase_date">购置日期 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="purchase_date" type="date" required value={draft.purchase_date} onChange={(e) => setDraft({ ...draft, purchase_date: e.target.value })} /></HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="original_value">原值 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="original_value" type="number" min={1} value={draft.original_value} onChange={(e) => setDraft({ ...draft, original_value: Number(e.target.value) })} /></HaloFieldContent>
          </HaloField>
        </form>
      </Modal>

      <Modal open={invOpen} title="录入盘点记录" onClose={() => setInvOpen(false)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setInvOpen(false)}>取消</TextureButton>
          <TextureButton type="submit" form="inv-form">保存</TextureButton>
        </>
      }>
        <form id="inv-form" className="grid gap-3" onSubmit={(e) => {
          e.preventDefault()
          addInventory({ asset_id: Number(invAsset), inventory_date: "2026-12-25", inventory_result: invResult, remark: invRemark })
          setInvOpen(false)
          showPolishedToast({ title: "盘点记录已保存" })
        }}>
          <HaloField>
            <HaloFieldLabel htmlFor="inv-asset">资产 *</HaloFieldLabel>
            <HaloFieldContent>
              <NativeSelect id="inv-asset" required value={invAsset} onChange={(e) => setInvAsset(e.target.value)}>
                {assets.slice(0, 20).map((a) => <option key={a.id} value={a.id}>{a.asset_code} {a.asset_name}</option>)}
              </NativeSelect>
            </HaloFieldContent>
          </HaloField>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">盘点结果 *</legend>
            <HaloSegmented value={invResult} onValueChange={(v) => setInvResult(v as InventoryResult)} items={["正常", "盘盈", "盘亏", "损毁"].map((v) => ({ value: v, label: v }))} />
          </fieldset>
          <HaloField>
            <HaloFieldLabel htmlFor="inv-remark">差异说明</HaloFieldLabel>
            <HaloFieldContent><HaloTextarea id="inv-remark" value={invRemark} onChange={(e) => setInvRemark(e.target.value)} /></HaloFieldContent>
          </HaloField>
        </form>
      </Modal>
    </div>
  )
}
