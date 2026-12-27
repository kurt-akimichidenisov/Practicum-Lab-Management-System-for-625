import { useMemo, useState } from "react"

import { Modal } from "@/components/Modal"
import { NativeSelect } from "@/components/NativeSelect"
import { Pager, paginate } from "@/components/Pager"
import { StatusBadge } from "@/components/StatusBadge"
import { HaloField, HaloFieldContent, HaloFieldLabel } from "@/components/ui/halo-field"
import { HaloInput } from "@/components/ui/halo-input"
import { HaloSearchInput } from "@/components/ui/halo-search"
import { HaloTabs, HaloTabsContent, HaloTabsIndicator, HaloTabsList, HaloTabsTrigger } from "@/components/ui/halo-tabs"
import { showPolishedToast } from "@/components/ui/halo-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TextureButton } from "@/components/ui/texture-button"
import { formatDateTime } from "@/lib/format"
import { isOverdue, overdueDays, useStore } from "@/store"

export function BorrowsPage() {
  const { session, borrows, equipment, users, createBorrow, returnBorrow } = useStore()
  const [tab, setTab] = useState("all")
  const [keyword, setKeyword] = useState("")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [equipmentId, setEquipmentId] = useState("")
  const [due, setDue] = useState("2026-12-31T18:00")
  const [purpose, setPurpose] = useState("课程实训")
  const [borrowerId, setBorrowerId] = useState(String(session?.id ?? ""))
  const idle = equipment.filter((e) => e.status === "闲置")

  const visible = useMemo(() => {
    return borrows.filter((item) => {
      if (session?.role === "TEACHER" && item.borrower_id !== session.id) return false
      if (tab === "mine" && item.borrower_id !== session?.id) return false
      if (tab === "overdue" && !isOverdue(item)) return false
      const eq = equipment.find((e) => e.id === item.equipment_id)
      if (keyword && !`${item.borrow_no}${eq?.equipment_name ?? ""}`.includes(keyword)) return false
      return true
    })
  }, [borrows, session, tab, keyword, equipment])

  const overdueCount = visible.filter((b) => isOverdue(b)).length
  const rows = paginate(visible, page, 10)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">设备借用与归还</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            登记设备借用与归还。超期由借用中且 due_time 早于当前时间实时判断，不另存状态。
          </p>
        </div>
        <TextureButton type="button" onClick={() => setOpen(true)}>登记借用</TextureButton>
      </div>

      <HaloTabs value={tab} onValueChange={setTab}>
        <HaloTabsList variant="pill">
          <HaloTabsTrigger value="all">{session?.role === "TEACHER" ? "我的借用" : "全部借用记录"}</HaloTabsTrigger>
          {session?.role !== "TEACHER" ? <HaloTabsTrigger value="mine">我的借用</HaloTabsTrigger> : null}
          <HaloTabsTrigger value="overdue">超期提醒 {overdueCount}</HaloTabsTrigger>
          <HaloTabsIndicator variant="pill" />
        </HaloTabsList>
        <HaloTabsContent value={tab} className="space-y-4">
          <search>
            <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setPage(1) }}>
              <div className="min-w-56 flex-1">
                <label className="mb-1 block text-sm" htmlFor="borrow-q">关键词</label>
                <HaloSearchInput id="borrow-q" value={keyword} placeholder="单号 / 设备名称" onChange={(e) => setKeyword(e.target.value)} onClear={() => setKeyword("")} />
              </div>
              <TextureButton type="submit" size="sm">查询</TextureButton>
            </form>
          </search>
          <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="借用记录">
            <Table>
              <caption className="sr-only">设备借用归还记录</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">借用单号</TableHead>
                  <TableHead scope="col">设备名称</TableHead>
                  <TableHead scope="col">借用人</TableHead>
                  <TableHead scope="col">借出时间</TableHead>
                  <TableHead scope="col">应还时间</TableHead>
                  <TableHead scope="col">借用状态</TableHead>
                  <TableHead scope="col">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((item) => {
                  const eq = equipment.find((e) => e.id === item.equipment_id)
                  const user = users.find((u) => u.id === item.borrower_id)
                  const overdue = isOverdue(item)
                  return (
                    <TableRow key={item.id}>
                      <TableCell>{item.borrow_no}</TableCell>
                      <TableCell>
                        <div>{eq?.equipment_name}</div>
                        <div className="text-xs text-muted-foreground">{eq?.equipment_code}</div>
                      </TableCell>
                      <TableCell>{user?.real_name}</TableCell>
                      <TableCell>{formatDateTime(item.borrow_time)}</TableCell>
                      <TableCell className={overdue ? "text-destructive" : undefined}>{formatDateTime(item.due_time)}</TableCell>
                      <TableCell className="flex flex-wrap gap-1">
                        <StatusBadge label={item.borrow_status} />
                        {overdue ? <StatusBadge label={`已超期 ${overdueDays(item)} 天`} alert /> : null}
                      </TableCell>
                      <TableCell>
                        {item.borrow_status === "借用中" ? (
                          <TextureButton type="button" size="sm" variant="secondary" onClick={() => {
                            const err = returnBorrow(item.id)
                            if (err) showPolishedToast({ title: "归还失败", description: err, rimVariant: "destructive" })
                            else showPolishedToast({ title: "已归还", description: "设备已恢复为闲置" })
                          }}>一键归还</TextureButton>
                        ) : "—"}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <Pager total={visible.length} page={page} pageSize={10} onPage={setPage} />
        </HaloTabsContent>
      </HaloTabs>

      <Modal open={open} title="登记借用" onClose={() => setOpen(false)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setOpen(false)}>取消</TextureButton>
          <TextureButton type="submit" form="borrow-form">确认借出</TextureButton>
        </>
      }>
        <form id="borrow-form" className="grid gap-3" onSubmit={(e) => {
          e.preventDefault()
          const err = createBorrow(Number(equipmentId), due.replace("T", " "), purpose, Number(borrowerId))
          if (err) showPolishedToast({ title: "无法借出", description: err, rimVariant: "destructive" })
          else { setOpen(false); showPolishedToast({ title: "借用已登记" }) }
        }}>
          <HaloField>
            <HaloFieldLabel htmlFor="borrow-eq">闲置设备 *</HaloFieldLabel>
            <HaloFieldContent>
              <NativeSelect id="borrow-eq" name="equipmentId" required value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)}>
                <option value="">请选择闲置设备</option>
                {idle.slice(0, 30).map((item) => (
                  <option key={item.id} value={item.id}>{item.equipment_code} {item.equipment_name}</option>
                ))}
              </NativeSelect>
            </HaloFieldContent>
          </HaloField>
          {session?.role === "LAB_ADMIN" ? (
            <HaloField>
              <HaloFieldLabel htmlFor="borrower">借用人 *</HaloFieldLabel>
              <HaloFieldContent>
                <NativeSelect id="borrower" name="borrowerId" required value={borrowerId} onChange={(e) => setBorrowerId(e.target.value)}>
                  {users.filter((u) => u.status === 1).map((u) => (
                    <option key={u.id} value={u.id}>{u.real_name}</option>
                  ))}
                </NativeSelect>
              </HaloFieldContent>
            </HaloField>
          ) : null}
          <HaloField>
            <HaloFieldLabel htmlFor="due">应还时间 *</HaloFieldLabel>
            <HaloFieldContent>
              <HaloInput id="due" type="datetime-local" required value={due} onChange={(e) => setDue(e.target.value)} />
            </HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="purpose">用途</HaloFieldLabel>
            <HaloFieldContent>
              <HaloInput id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
            </HaloFieldContent>
          </HaloField>
        </form>
      </Modal>
    </div>
  )
}
