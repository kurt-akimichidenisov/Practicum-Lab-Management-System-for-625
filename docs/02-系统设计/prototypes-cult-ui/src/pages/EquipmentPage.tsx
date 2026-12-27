import { useMemo, useState } from "react"

import { Modal } from "@/components/Modal"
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
import type { Equipment, EquipmentStatus } from "@/data/types"
import { formatMoney } from "@/lib/format"
import { dictName, useStore } from "@/store"

export function EquipmentPage() {
  const store = useStore()
  const { session, equipment, rooms, dicts, statusLogs, saveEquipment, changeEquipmentStatus } = store
  const canWrite = session?.role === "LAB_ADMIN"
  const [roomId, setRoomId] = useState("全部实训室")
  const [category, setCategory] = useState("全部类别")
  const [status, setStatus] = useState("全部状态")
  const [keyword, setKeyword] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Equipment | null>(equipment[0] ?? null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [nextStatus, setNextStatus] = useState<EquipmentStatus>(equipment[0]?.status ?? "闲置")
  const [reason, setReason] = useState("")
  const [editing, setEditing] = useState<(Omit<Equipment, "id"> & { id?: number }) | null>(null)
  const [error, setError] = useState("")

  const categories = dicts.filter((d) => d.dict_type === "equipment_category" && d.status === 1)

  const filtered = useMemo(() => {
    return equipment.filter((item) => {
      if (roomId !== "全部实训室" && String(item.room_id) !== roomId) return false
      if (category !== "全部类别" && item.category_code !== category) return false
      if (status === "闲置设备" && item.status !== "闲置") return false
      if (status !== "全部状态" && status !== "闲置设备" && item.status !== status) return false
      if (keyword && !`${item.equipment_code}${item.equipment_name}`.includes(keyword)) return false
      return true
    })
  }, [equipment, roomId, category, status, keyword])

  const rows = paginate(filtered, page, 10)
  const logs = selected ? statusLogs.filter((l) => l.equipment_id === selected.id) : []

  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">设备台账与状态变更</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          维护设备台账。变更状态（在用、闲置、维修、报废）并自动留存状态变更记录。
        </p>
      </div>
      <search>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setPage(1) }}>
          <div className="grid gap-1">
            <label className="text-sm" htmlFor="eq-room">实训室</label>
            <HaloSelect value={roomId} onValueChange={(v) => setRoomId(String(v))}>
              <HaloSelectTrigger id="eq-room"><HaloSelectValue>{roomId === "全部实训室" ? "全部实训室" : rooms.find((r) => String(r.id) === roomId)?.room_code}</HaloSelectValue></HaloSelectTrigger>
              <HaloSelectContent>
                <HaloSelectItem value="全部实训室" index={0}>全部实训室</HaloSelectItem>
                {rooms.map((room, index) => (
                  <HaloSelectItem key={room.id} value={String(room.id)} index={index + 1}>{room.room_code}</HaloSelectItem>
                ))}
              </HaloSelectContent>
            </HaloSelect>
          </div>
          <div className="grid gap-1">
            <label className="text-sm" htmlFor="eq-cat">类别</label>
            <HaloSelect value={category} onValueChange={(v) => setCategory(String(v))}>
              <HaloSelectTrigger id="eq-cat"><HaloSelectValue>{category === "全部类别" ? "全部类别" : dictName(dicts, "equipment_category", category)}</HaloSelectValue></HaloSelectTrigger>
              <HaloSelectContent>
                <HaloSelectItem value="全部类别" index={0}>全部类别</HaloSelectItem>
                {categories.map((item, index) => (
                  <HaloSelectItem key={item.id} value={item.dict_code} index={index + 1}>{item.dict_name}</HaloSelectItem>
                ))}
              </HaloSelectContent>
            </HaloSelect>
          </div>
          <div className="grid gap-1">
            <label className="text-sm" htmlFor="eq-status">状态</label>
            <HaloSelect value={status} onValueChange={(v) => setStatus(String(v))}>
              <HaloSelectTrigger id="eq-status"><HaloSelectValue>{status}</HaloSelectValue></HaloSelectTrigger>
              <HaloSelectContent>
                {["全部状态", "在用", "闲置", "维修", "报废", "闲置设备"].map((item, index) => (
                  <HaloSelectItem key={item} value={item} index={index}>{item}</HaloSelectItem>
                ))}
              </HaloSelectContent>
            </HaloSelect>
          </div>
          <div className="min-w-52 flex-1">
            <label className="mb-1 block text-sm" htmlFor="eq-keyword">关键词</label>
            <HaloSearchInput id="eq-keyword" value={keyword} placeholder="编号 / 名称" onChange={(e) => setKeyword(e.target.value)} onClear={() => setKeyword("")} />
          </div>
          <TextureButton type="submit" size="sm">查询</TextureButton>
          {canWrite ? (
            <TextureButton type="button" size="sm" onClick={() => setEditing({
              equipment_code: "",
              equipment_name: "",
              category_code: "computer",
              model_spec: "",
              room_id: rooms[0]?.id ?? 1,
              status: "闲置",
              purchase_date: "2026-12-01",
              unit_price: 0,
              remark: "",
            })}>新增设备</TextureButton>
          ) : null}
        </form>
      </search>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="设备台账">
          <Table>
            <caption className="sr-only">设备台账</caption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">设备编号</TableHead>
                <TableHead scope="col">设备名称</TableHead>
                <TableHead scope="col">类别</TableHead>
                <TableHead scope="col">所属实训室</TableHead>
                <TableHead scope="col">状态</TableHead>
                <TableHead scope="col">单价（元）</TableHead>
                <TableHead scope="col">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <button type="button" className="font-medium hover:underline" onClick={() => { setSelected(item); setNextStatus(item.status); setPanelOpen(true) }}>
                      {item.equipment_code}
                    </button>
                  </TableCell>
                  <TableCell>{item.equipment_name}</TableCell>
                  <TableCell>{dictName(dicts, "equipment_category", item.category_code)}</TableCell>
                  <TableCell>{rooms.find((r) => r.id === item.room_id)?.room_code}</TableCell>
                  <TableCell><StatusBadge label={item.status} /></TableCell>
                  <TableCell className="tabular-nums">{formatMoney(item.unit_price)}</TableCell>
                  <TableCell className="space-x-2">
                    {canWrite ? <button type="button" className="text-sm underline" onClick={() => setEditing(item)}>编辑</button> : null}
                    <button type="button" className="text-sm underline" onClick={() => { setSelected(item); setNextStatus(item.status); setPanelOpen(true) }}>
                      {canWrite ? "变更状态" : "查看留痕"}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <SidePanel
          panelOpen={panelOpen}
          handlePanelOpen={() => setPanelOpen((v) => !v)}
          className="w-[300px] rounded-xl border bg-card text-foreground md:w-[340px]"
          renderButton={(toggle) => (
            <div className="flex w-full items-center justify-between gap-2 pr-3">
              <p className="text-sm font-medium">设备状态变更</p>
              <TextureButton type="button" variant="secondary" size="sm" onClick={toggle}>{panelOpen ? "收起" : "展开"}</TextureButton>
            </div>
          )}
        >
          {selected ? (
            <div className="space-y-3 px-4 pb-4 text-sm">
              <p className="font-medium">{selected.equipment_name}</p>
              <p className="text-muted-foreground">{selected.equipment_code} · {selected.model_spec}</p>
              <StatusBadge label={selected.status} />
              {canWrite ? (
                <>
                  <fieldset>
                    <legend className="mb-2 font-medium">变更后状态 *</legend>
                    <HaloSegmented
                      value={nextStatus}
                      onValueChange={(v) => setNextStatus(v as EquipmentStatus)}
                      items={["在用", "闲置", "维修", "报废"].map((v) => ({ value: v, label: v }))}
                    />
                  </fieldset>
                  <HaloField>
                    <HaloFieldLabel htmlFor="change_reason">变更原因 *</HaloFieldLabel>
                    <HaloFieldContent>
                      <HaloTextarea id="change_reason" value={reason} onChange={(e) => setReason(e.target.value)} />
                    </HaloFieldContent>
                  </HaloField>
                  <TextureButton type="button" size="sm" onClick={() => {
                    const err = changeEquipmentStatus(selected.id, nextStatus, reason)
                    if (err) showPolishedToast({ title: "未能变更", description: err, rimVariant: "destructive" })
                    else {
                      setReason("")
                      setSelected({ ...selected, status: nextStatus })
                      showPolishedToast({ title: "状态已更新并留痕" })
                    }
                  }}>确认变更</TextureButton>
                </>
              ) : null}
              <div>
                <p className="mb-2 font-medium">状态变更记录</p>
                <ol className="space-y-2">
                  {logs.map((log) => (
                    <li key={log.id} className="rounded-lg border p-2">
                      <p>{log.change_time}</p>
                      <p>{log.before_status} → {log.after_status}</p>
                      <p className="text-muted-foreground">{log.change_reason}</p>
                      <p className="text-xs text-muted-foreground">操作人：{log.operator_name}</p>
                    </li>
                  ))}
                  {logs.length === 0 ? <li className="text-muted-foreground">暂无变更记录</li> : null}
                </ol>
              </div>
            </div>
          ) : <p className="px-4 pb-4 text-sm text-muted-foreground">请选择设备。</p>}
        </SidePanel>
      </div>
      <Pager total={filtered.length} page={page} pageSize={10} onPage={setPage} />

      <Modal open={Boolean(editing)} title={editing?.id ? "编辑设备" : "新增设备"} onClose={() => setEditing(null)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setEditing(null)}>取消</TextureButton>
          <TextureButton type="submit" form="eq-form">保存</TextureButton>
        </>
      }>
        {editing ? (
          <form id="eq-form" className="grid gap-3" onSubmit={(e) => {
            e.preventDefault()
            const err = saveEquipment(editing)
            if (err) setError(err)
            else { setEditing(null); showPolishedToast({ title: "设备已保存" }) }
          }}>
            {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
            <HaloField>
              <HaloFieldLabel htmlFor="equipment_code">设备编号 *</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="equipment_code" required value={editing.equipment_code} onChange={(e) => setEditing({ ...editing, equipment_code: e.target.value })} /></HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="equipment_name">设备名称 *</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="equipment_name" required value={editing.equipment_name} onChange={(e) => setEditing({ ...editing, equipment_name: e.target.value })} /></HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="unit_price">单价 *</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="unit_price" type="number" min={0} value={editing.unit_price} onChange={(e) => setEditing({ ...editing, unit_price: Number(e.target.value) })} /></HaloFieldContent>
            </HaloField>
          </form>
        ) : null}
      </Modal>
    </div>
  )
}
