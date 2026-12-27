import { useMemo, useState } from "react"

import { Modal } from "@/components/Modal"
import { Pager, paginate } from "@/components/Pager"
import { StatusBadge } from "@/components/StatusBadge"
import { HaloSearchInput } from "@/components/ui/halo-search"
import {
  HaloSelect,
  HaloSelectContent,
  HaloSelectItem,
  HaloSelectTrigger,
  HaloSelectValue,
} from "@/components/ui/halo-select"
import { HaloTabs, HaloTabsContent, HaloTabsIndicator, HaloTabsList, HaloTabsTrigger } from "@/components/ui/halo-tabs"
import { HaloField, HaloFieldContent, HaloFieldLabel } from "@/components/ui/halo-field"
import { HaloInput, HaloTextarea } from "@/components/ui/halo-input"
import { HaloSegmented } from "@/components/ui/halo-segmented"
import { SidePanel } from "@/components/ui/side-panel"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TextureButton } from "@/components/ui/texture-button"
import type { LabRoom, LabStatus } from "@/data/types"
import { showPolishedToast } from "@/components/ui/halo-toast"
import { useStore } from "@/store"

const emptyRoom: Omit<LabRoom, "id"> = {
  room_code: "",
  room_name: "",
  building: "实训楼",
  floor_no: "3层",
  capacity: 40,
  status: "可用",
  occupancy_info: "当前空闲",
  remark: "",
}

export function LabsPage() {
  const { session, rooms, saveRoom, deleteRoom } = useStore()
  const canWrite = session?.role === "LAB_ADMIN"
  const [floor, setFloor] = useState("全部楼层")
  const [status, setStatus] = useState("全部状态")
  const [keyword, setKeyword] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<LabRoom | null>(rooms[0] ?? null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [editing, setEditing] = useState<(Omit<LabRoom, "id"> & { id?: number }) | null>(null)
  const [error, setError] = useState("")

  const filtered = useMemo(() => {
    return rooms.filter((room) => {
      if (floor !== "全部楼层" && room.floor_no !== floor) return false
      if (status !== "全部状态" && room.status !== status) return false
      if (keyword && !`${room.room_code}${room.room_name}`.includes(keyword)) return false
      return true
    })
  }, [rooms, floor, status, keyword])

  const rows = paginate(filtered, page, 10)

  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">实训室管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          维护实训室基础信息、状态与当前占用情况。{canWrite ? "支持按楼层、状态、名称组合查询。" : "当前角色仅可查询与查看详情。"}
        </p>
      </div>

      <HaloTabs defaultValue="list">
        <HaloTabsList variant="underline">
          <HaloTabsTrigger value="list">实训室列表</HaloTabsTrigger>
          <HaloTabsTrigger value="occupy">占用一览</HaloTabsTrigger>
          <HaloTabsIndicator variant="underline" />
        </HaloTabsList>
        <HaloTabsContent value="list" className="space-y-4">
          <search>
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                setPage(1)
              }}
            >
              <div className="grid gap-1">
                <label className="text-sm" htmlFor="lab-floor">楼层</label>
                <HaloSelect value={floor} onValueChange={(v) => setFloor(String(v))} placeholder="全部楼层">
                  <HaloSelectTrigger id="lab-floor"><HaloSelectValue>{floor}</HaloSelectValue></HaloSelectTrigger>
                  <HaloSelectContent>
                    {["全部楼层", "1层", "2层", "3层", "4层", "5层"].map((item, index) => (
                      <HaloSelectItem key={item} value={item} index={index}>{item}</HaloSelectItem>
                    ))}
                  </HaloSelectContent>
                </HaloSelect>
              </div>
              <div className="grid gap-1">
                <label className="text-sm" htmlFor="lab-status">状态</label>
                <HaloSelect value={status} onValueChange={(v) => setStatus(String(v))} placeholder="全部状态">
                  <HaloSelectTrigger id="lab-status"><HaloSelectValue>{status}</HaloSelectValue></HaloSelectTrigger>
                  <HaloSelectContent>
                    {["全部状态", "可用", "维修", "停用"].map((item, index) => (
                      <HaloSelectItem key={item} value={item} index={index}>{item}</HaloSelectItem>
                    ))}
                  </HaloSelectContent>
                </HaloSelect>
              </div>
              <div className="min-w-56 flex-1">
                <label className="mb-1 block text-sm" htmlFor="lab-keyword">关键词</label>
                <HaloSearchInput id="lab-keyword" value={keyword} placeholder="编号 / 名称" onChange={(e) => setKeyword(e.target.value)} onClear={() => setKeyword("")} />
              </div>
              <TextureButton type="submit" size="sm">查询</TextureButton>
              {canWrite ? (
                <TextureButton type="button" size="sm" onClick={() => { setEditing({ ...emptyRoom }); setError("") }}>
                  新增实训室
                </TextureButton>
              ) : null}
            </form>
          </search>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
            <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="实训室列表">
              <Table>
                <caption className="sr-only">实训室台账</caption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">实训室编号</TableHead>
                    <TableHead scope="col">实训室名称</TableHead>
                    <TableHead scope="col">楼栋楼层</TableHead>
                    <TableHead scope="col">容纳人数</TableHead>
                    <TableHead scope="col">状态</TableHead>
                    <TableHead scope="col">当前占用情况</TableHead>
                    <TableHead scope="col">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell>
                        <button type="button" className="font-medium underline-offset-2 hover:underline" onClick={() => { setSelected(room); setPanelOpen(true) }}>
                          {room.room_code}
                        </button>
                      </TableCell>
                      <TableCell>{room.room_name}</TableCell>
                      <TableCell>{room.building} {room.floor_no}</TableCell>
                      <TableCell>{room.capacity} 人</TableCell>
                      <TableCell><StatusBadge label={room.status} /></TableCell>
                      <TableCell className="max-w-48 truncate" title={room.occupancy_info}>{room.occupancy_info}</TableCell>
                      <TableCell className="space-x-2">
                        <button type="button" className="text-sm underline" onClick={() => { setSelected(room); setPanelOpen(true) }}>详情</button>
                        {canWrite ? (
                          <button type="button" className="text-sm underline" onClick={() => { setEditing(room); setError("") }}>编辑</button>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <SidePanel
              panelOpen={panelOpen}
              handlePanelOpen={() => setPanelOpen((v) => !v)}
              className="w-[280px] rounded-xl border bg-card text-foreground md:w-[320px]"
              renderButton={(toggle) => (
                <div className="flex w-full items-center justify-between gap-2 pr-3">
                  <p className="text-sm font-medium">{selected ? selected.room_name : "实训室详情"}</p>
                  <TextureButton type="button" variant="secondary" size="sm" onClick={toggle}>
                    {panelOpen ? "收起" : "展开"}
                  </TextureButton>
                </div>
              )}
            >
              {selected ? (
                <div className="space-y-2 px-4 pb-4 text-sm">
                  <p>编号：{selected.room_code}</p>
                  <p>位置：{selected.building} {selected.floor_no}</p>
                  <p>容量：{selected.capacity} 人</p>
                  <p>状态：{selected.status}</p>
                  <p>占用：{selected.occupancy_info}</p>
                  <p>备注：{selected.remark || "无"}</p>
                  {canWrite ? (
                    <TextureButton type="button" variant="destructive" size="sm" onClick={() => {
                      if (!confirm("确认删除该实训室？")) return
                      const err = deleteRoom(selected.id)
                      if (err) showPolishedToast({ title: "无法删除", description: err, rimVariant: "destructive" })
                      else { setPanelOpen(false); showPolishedToast({ title: "已删除" }) }
                    }}>删除</TextureButton>
                  ) : null}
                </div>
              ) : (
                <p className="px-4 pb-4 text-sm text-muted-foreground">请选择一条实训室记录。</p>
              )}
            </SidePanel>
          </div>
          <Pager total={filtered.length} page={page} pageSize={10} onPage={setPage} />
        </HaloTabsContent>
        <HaloTabsContent value="occupy">
          <ul className="grid gap-3 md:grid-cols-2">
            {rooms.map((room) => (
              <li key={room.id} className="rounded-xl border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{room.room_name}</p>
                  <StatusBadge label={room.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{room.occupancy_info}</p>
              </li>
            ))}
          </ul>
        </HaloTabsContent>
      </HaloTabs>

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "编辑实训室" : "新增实训室"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <TextureButton type="button" variant="secondary" onClick={() => setEditing(null)}>取消</TextureButton>
            <TextureButton type="submit" form="lab-form">保存</TextureButton>
          </>
        }
      >
        {editing ? (
          <form
            id="lab-form"
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              const err = saveRoom(editing)
              if (err) setError(err)
              else {
                setEditing(null)
                showPolishedToast({ title: "已保存实训室" })
              }
            }}
          >
            {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
            <HaloField>
              <HaloFieldLabel htmlFor="room_code">实训室编号 *</HaloFieldLabel>
              <HaloFieldContent>
                <HaloInput id="room_code" name="room_code" required value={editing.room_code} onChange={(e) => setEditing({ ...editing, room_code: e.target.value })} />
              </HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="room_name">实训室名称 *</HaloFieldLabel>
              <HaloFieldContent>
                <HaloInput id="room_name" name="room_name" required value={editing.room_name} onChange={(e) => setEditing({ ...editing, room_name: e.target.value })} />
              </HaloFieldContent>
            </HaloField>
            <div className="grid gap-3 sm:grid-cols-2">
              <HaloField>
                <HaloFieldLabel htmlFor="building">所在楼栋</HaloFieldLabel>
                <HaloFieldContent>
                  <HaloInput id="building" value={editing.building} onChange={(e) => setEditing({ ...editing, building: e.target.value })} />
                </HaloFieldContent>
              </HaloField>
              <HaloField>
                <HaloFieldLabel htmlFor="floor_no">所在楼层 *</HaloFieldLabel>
                <HaloFieldContent>
                  <HaloInput id="floor_no" required value={editing.floor_no} onChange={(e) => setEditing({ ...editing, floor_no: e.target.value })} />
                </HaloFieldContent>
              </HaloField>
            </div>
            <HaloField>
              <HaloFieldLabel htmlFor="capacity">容纳人数 *</HaloFieldLabel>
              <HaloFieldContent>
                <HaloInput id="capacity" type="number" min={1} required value={editing.capacity} onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) })} />
              </HaloFieldContent>
            </HaloField>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">实训室状态 *</legend>
              <HaloSegmented
                value={editing.status}
                onValueChange={(v) => setEditing({ ...editing, status: v as LabStatus })}
                items={[{ value: "可用", label: "可用" }, { value: "维修", label: "维修" }, { value: "停用", label: "停用" }]}
              />
            </fieldset>
            <HaloField>
              <HaloFieldLabel htmlFor="occupancy">当前占用情况</HaloFieldLabel>
              <HaloFieldContent>
                <HaloInput id="occupancy" value={editing.occupancy_info} onChange={(e) => setEditing({ ...editing, occupancy_info: e.target.value })} />
              </HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="remark">备注</HaloFieldLabel>
              <HaloFieldContent>
                <HaloTextarea id="remark" value={editing.remark} onChange={(e) => setEditing({ ...editing, remark: e.target.value })} />
              </HaloFieldContent>
            </HaloField>
          </form>
        ) : null}
      </Modal>
    </div>
  )
}
