import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import {
  assetsFilled,
  borrowsFilled,
  consumablesFilled,
  dicts as dictSeed,
  equipmentSeed,
  inventoriesFilled,
  logsSeed,
  ROLE_LABEL,
  roles as roleSeed,
  rooms as roomSeed,
  statusLogsSeed,
  stockRecordsSeed,
  userLabel,
  users as userSeed,
} from "@/data/mock"
import type {
  BorrowRecord,
  Consumable,
  DictItem,
  Equipment,
  EquipmentStatus,
  FixedAsset,
  InventoryRecord,
  LabRoom,
  OperLog,
  RoleCode,
  RoleInfo,
  SessionUser,
  StatusLog,
  StockRecord,
  UserAccount,
} from "@/data/types"
import { PROTOTYPE_NOW, yearsElapsed } from "@/lib/format"

const SESSION_KEY = "lms-cult-session"

function readSession(): SessionUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

function nextId(list: { id: number }[]) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

function stamp() {
  const d = PROTOTYPE_NOW
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function isOverdue(record: BorrowRecord, now = PROTOTYPE_NOW) {
  return record.borrow_status === "借用中" && new Date(record.due_time.replace(" ", "T")) < now
}

export function overdueDays(record: BorrowRecord, now = PROTOTYPE_NOW) {
  if (!isOverdue(record, now)) return 0
  const due = new Date(record.due_time.replace(" ", "T"))
  return Math.max(1, Math.ceil((now.getTime() - due.getTime()) / 86_400_000))
}

export function depreciationHint(asset: FixedAsset) {
  const used = yearsElapsed(asset.purchase_date)
  if (used >= asset.useful_life_years) return "已满年限" as const
  if (used >= asset.useful_life_years - 1) return "临近到期" as const
  return "正常使用" as const
}

export function dictName(dicts: DictItem[], type: string, code: string) {
  return dicts.find((d) => d.dict_type === type && d.dict_code === code)?.dict_name ?? code
}

type Store = {
  session: SessionUser | null
  loginAs: (role: RoleCode) => void
  logout: () => void
  users: UserAccount[]
  roles: RoleInfo[]
  dicts: DictItem[]
  logs: OperLog[]
  rooms: LabRoom[]
  equipment: Equipment[]
  statusLogs: StatusLog[]
  borrows: BorrowRecord[]
  assets: FixedAsset[]
  inventories: InventoryRecord[]
  consumables: Consumable[]
  stockRecords: StockRecord[]
  saveRoom: (room: Omit<LabRoom, "id"> & { id?: number }) => string | null
  deleteRoom: (id: number) => string | null
  saveEquipment: (item: Omit<Equipment, "id"> & { id?: number }) => string | null
  changeEquipmentStatus: (id: number, status: EquipmentStatus, reason: string) => string | null
  createBorrow: (equipmentId: number, dueTime: string, purpose: string, borrowerId?: number) => string | null
  returnBorrow: (id: number) => string | null
  saveAsset: (item: Omit<FixedAsset, "id"> & { id?: number }) => string | null
  addInventory: (item: Omit<InventoryRecord, "id" | "inventory_no" | "inspector_name">) => string | null
  saveConsumable: (item: Omit<Consumable, "id" | "current_stock"> & { id?: number; current_stock?: number }) => string | null
  stockMove: (consumableId: number, type: StockRecord["record_type"], quantity: number, unitPrice: number, recipientId: number | null, remark: string) => string | null
  saveUser: (item: Omit<UserAccount, "id"> & { id?: number }) => string | null
  toggleUser: (id: number) => string | null
  saveDict: (item: Omit<DictItem, "id"> & { id?: number }) => string | null
  saveRolePermissions: (id: number, permission_scope: string[]) => void
}

const StoreContext = createContext<Store | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionUser | null>(() => readSession())
  const [users, setUsers] = useState(userSeed)
  const [roles, setRoles] = useState(roleSeed)
  const [dicts, setDicts] = useState(dictSeed)
  const [logs, setLogs] = useState(logsSeed)
  const [rooms, setRooms] = useState(roomSeed)
  const [equipment, setEquipment] = useState(() => {
    const borrowedIds = new Set(
      borrowsFilled.filter((b) => b.borrow_status === "借用中").map((b) => b.equipment_id)
    )
    return equipmentSeed.map((item) =>
      borrowedIds.has(item.id) && item.status === "闲置" ? { ...item, status: "在用" as const } : item
    )
  })
  const [statusLogs, setStatusLogs] = useState(statusLogsSeed)
  const [borrows, setBorrows] = useState(borrowsFilled)
  const [assets, setAssets] = useState(assetsFilled)
  const [inventories, setInventories] = useState(inventoriesFilled)
  const [consumables, setConsumables] = useState(consumablesFilled)
  const [stockRecords, setStockRecords] = useState(stockRecordsSeed)

  const pushLog = useCallback((module_name: string, oper_type: string, oper_content: string, oper_result: OperLog["oper_result"] = "成功") => {
    setLogs((prev) => [
      {
        id: nextId(prev),
        operator_name: session ? ROLE_LABEL[session.role] : "系统",
        module_name,
        oper_type,
        oper_content,
        oper_result,
        oper_time: stamp(),
      },
      ...prev,
    ])
  }, [session?.role])

  const value = useMemo<Store>(() => ({
    session,
    loginAs: (role) => {
      const user = users.find((u) => u.role === role && u.status === 1)
      if (!user) return
      const next = { id: user.id, username: user.username, real_name: user.real_name, role: user.role, department: user.department }
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
      setSession(next)
    },
    logout: () => {
      sessionStorage.removeItem(SESSION_KEY)
      setSession(null)
    },
    users,
    roles,
    dicts,
    logs,
    rooms,
    equipment,
    statusLogs,
    borrows,
    assets,
    inventories,
    consumables,
    stockRecords,
    saveRoom: (room) => {
      if (!room.room_code || !room.room_name) return "请填写实训室编号和名称。"
      if (room.capacity <= 0) return "容纳人数须为正整数。"
      if (rooms.some((r) => r.room_code === room.room_code && r.id !== room.id)) return "实训室编号已存在。"
      if (room.id) {
        setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, ...room, id: room.id } : r)))
        pushLog("实训室管理", "修改", `修改实训室 ${room.room_code}`)
      } else {
        setRooms((prev) => [...prev, { ...room, id: nextId(prev) }])
        pushLog("实训室管理", "新增", `新增实训室 ${room.room_code}`)
      }
      return null
    },
    deleteRoom: (id) => {
      if (equipment.some((e) => e.room_id === id) || assets.some((a) => a.room_id === id)) {
        return "该实训室仍关联设备或固定资产，不能删除。"
      }
      setRooms((prev) => prev.filter((r) => r.id !== id))
      pushLog("实训室管理", "删除", `删除实训室 #${id}`)
      return null
    },
    saveEquipment: (item) => {
      if (!item.equipment_code || !item.equipment_name) return "请填写设备编号和名称。"
      if (item.unit_price < 0) return "设备单价不得为负。"
      if (equipment.some((e) => e.equipment_code === item.equipment_code && e.id !== item.id)) return "设备编号已存在。"
      if (item.id) {
        setEquipment((prev) => prev.map((e) => (e.id === item.id ? { ...e, ...item, id: item.id, status: e.status } : e)))
        pushLog("设备管理", "修改", `修改设备 ${item.equipment_code}`)
      } else {
        setEquipment((prev) => [...prev, { ...item, id: nextId(prev), status: item.status || "闲置" }])
        pushLog("设备管理", "新增", `新增设备 ${item.equipment_code}`)
      }
      return null
    },
    changeEquipmentStatus: (id, status, reason) => {
      const current = equipment.find((e) => e.id === id)
      if (!current) return "设备不存在。"
      if (!reason.trim()) return "请填写变更原因。"
      if (current.status === status) return "目标状态与当前状态相同。"
      setEquipment((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)))
      setStatusLogs((prev) => [
        {
          id: nextId(prev),
          equipment_id: id,
          before_status: current.status,
          after_status: status,
          change_reason: reason.trim(),
          operator_name: session ? ROLE_LABEL[session.role] : "实训室管理员",
          change_time: stamp(),
        },
        ...prev,
      ])
      pushLog("设备管理", "状态变更", `${current.equipment_code} ${current.status} → ${status}`)
      return null
    },
    createBorrow: (equipmentId, dueTime, purpose, borrowerId) => {
      const item = equipment.find((e) => e.id === equipmentId)
      if (!item) return "设备不存在。"
      if (item.status !== "闲置") return "仅闲置设备可以借出。"
      if (!dueTime) return "请填写应还时间。"
      const borrower = borrowerId ?? session?.id
      if (!borrower) return "请选择借用人。"
      const borrowTime = stamp()
      if (new Date(dueTime.replace(" ", "T")) < new Date(borrowTime.replace(" ", "T"))) {
        return "应还时间不得早于借出时间。"
      }
      const rec: BorrowRecord = {
        id: nextId(borrows),
        borrow_no: `BR-20261225-${String(nextId(borrows)).padStart(3, "0")}`,
        equipment_id: equipmentId,
        borrower_id: borrower,
        handler_id: session?.id ?? 2,
        borrow_time: borrowTime,
        due_time: dueTime,
        return_time: null,
        borrow_status: "借用中",
        purpose,
        remark: "",
      }
      setBorrows((prev) => [rec, ...prev])
      setEquipment((prev) => prev.map((e) => (e.id === equipmentId ? { ...e, status: "在用" } : e)))
      pushLog("设备管理", "借用登记", `${rec.borrow_no} 借出 ${item.equipment_name}`)
      return null
    },
    returnBorrow: (id) => {
      const rec = borrows.find((b) => b.id === id)
      if (!rec || rec.borrow_status !== "借用中") return "该记录不可归还。"
      if (session?.role === "TEACHER" && rec.borrower_id !== session.id) return "只能归还本人借用记录。"
      setBorrows((prev) =>
        prev.map((b) => (b.id === id ? { ...b, borrow_status: "已归还", return_time: stamp() } : b))
      )
      setEquipment((prev) => prev.map((e) => (e.id === rec.equipment_id ? { ...e, status: "闲置" } : e)))
      pushLog("设备管理", "归还登记", `${rec.borrow_no} 已归还`)
      return null
    },
    saveAsset: (item) => {
      if (!item.asset_code || !item.asset_name) return "请填写资产编号和名称。"
      if (item.original_value <= 0) return "资产原值须大于 0。"
      if (item.useful_life_years <= 0) return "使用年限须为正整数。"
      if (assets.some((a) => a.asset_code === item.asset_code && a.id !== item.id)) return "资产编号已存在。"
      if (item.id) {
        setAssets((prev) => prev.map((a) => (a.id === item.id ? { ...a, ...item, id: item.id } : a)))
        pushLog("固定资产", "修改", `修改资产 ${item.asset_code}`)
      } else {
        setAssets((prev) => [...prev, { ...item, id: nextId(prev) }])
        pushLog("固定资产", "新增", `新增资产 ${item.asset_code}`)
      }
      return null
    },
    addInventory: (item) => {
      const rec: InventoryRecord = {
        ...item,
        id: nextId(inventories),
        inventory_no: `INV-202612-${String(nextId(inventories)).padStart(3, "0")}`,
        inspector_name: session ? userLabel(session.id) : "用户 02",
      }
      setInventories((prev) => [rec, ...prev])
      pushLog("固定资产", "盘点", `${rec.inventory_no} ${rec.inventory_result}`)
      return null
    },
    saveConsumable: (item) => {
      if (!item.consumable_code || !item.consumable_name) return "请填写耗材编号和名称。"
      if (item.ref_price <= 0) return "参考单价须大于 0。"
      if (item.min_stock_threshold < 0) return "预警下限不得为负。"
      if (consumables.some((c) => c.consumable_code === item.consumable_code && c.id !== item.id)) return "耗材编号已存在。"
      if (item.id) {
        setConsumables((prev) =>
          prev.map((c) => (c.id === item.id ? { ...c, ...item, id: item.id, current_stock: c.current_stock } : c))
        )
        pushLog("耗材管理", "修改", `修改耗材 ${item.consumable_code}`)
      } else {
        setConsumables((prev) => [...prev, { ...item, id: nextId(prev), current_stock: item.current_stock ?? 0 }])
        pushLog("耗材管理", "新增", `新增耗材 ${item.consumable_code}`)
      }
      return null
    },
    stockMove: (consumableId, type, quantity, unitPrice, recipientId, remark) => {
      const item = consumables.find((c) => c.id === consumableId)
      if (!item) return "耗材不存在。"
      if (quantity <= 0 || unitPrice <= 0) return "数量和单价须大于 0。"
      if (type === "领用出库" && item.current_stock < quantity) return "库存不足，无法出库。"
      const nextStock = type === "入库" ? item.current_stock + quantity : item.current_stock - quantity
      setConsumables((prev) => prev.map((c) => (c.id === consumableId ? { ...c, current_stock: nextStock } : c)))
      const rec: StockRecord = {
        id: nextId(stockRecords),
        record_no: `CSIO-20261225-${String(nextId(stockRecords)).padStart(3, "0")}`,
        consumable_id: consumableId,
        record_type: type,
        quantity,
        unit_price: unitPrice,
        total_amount: Number((quantity * unitPrice).toFixed(2)),
        recipient_id: type === "领用出库" ? recipientId : null,
        operator_name: session ? ROLE_LABEL[session.role] : "实训室管理员",
        record_time: stamp(),
        remark,
      }
      setStockRecords((prev) => [rec, ...prev])
      pushLog("耗材管理", type, `${item.consumable_name} ${type} ${quantity}${item.unit}`)
      return null
    },
    saveUser: (item) => {
      if (!item.username) return "请填写账号。"
      if (users.some((u) => u.username === item.username && u.id !== item.id)) return "登录账号已存在。"
      if (item.id) {
        setUsers((prev) => prev.map((u) => (u.id === item.id ? { ...u, ...item, id: item.id } : u)))
        pushLog("系统设置", "修改", `修改用户 ${item.username}`)
      } else {
        setUsers((prev) => {
          const id = nextId(prev)
          return [...prev, { ...item, id, real_name: item.real_name || userLabel(id) }]
        })
        pushLog("系统设置", "新增", `新增用户 ${item.username}`)
      }
      return null
    },
    toggleUser: (id) => {
      if (session?.id === id) return "不能停用当前登录账号。"
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: u.status === 1 ? 0 : 1 } : u)))
      pushLog("系统设置", "启停", `切换用户 #${id} 状态`)
      return null
    },
    saveDict: (item) => {
      if (!item.dict_type || !item.dict_code || !item.dict_name) return "请填写字典类型、编码和名称。"
      if (dicts.some((d) => d.dict_type === item.dict_type && d.dict_code === item.dict_code && d.id !== item.id)) {
        return "同一类型下字典编码须唯一。"
      }
      if (item.id) {
        setDicts((prev) => prev.map((d) => (d.id === item.id ? { ...d, ...item, id: item.id } : d)))
      } else {
        setDicts((prev) => [...prev, { ...item, id: nextId(prev) }])
      }
      pushLog("系统设置", "字典维护", `${item.dict_type}/${item.dict_code}`)
      return null
    },
    saveRolePermissions: (id, permission_scope) => {
      setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, permission_scope } : r)))
      pushLog("系统设置", "权限分配", `更新角色 #${id} 权限`)
    },
  }), [session, users, roles, dicts, logs, rooms, equipment, statusLogs, borrows, assets, inventories, consumables, stockRecords, pushLog])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within AppStoreProvider")
  return ctx
}

export { ROLE_LABEL }
