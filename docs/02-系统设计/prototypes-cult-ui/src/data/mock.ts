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
  RoleInfo,
  StatusLog,
  StockRecord,
  UserAccount,
} from "./types"

export const ROLE_LABEL: Record<UserAccount["role"], string> = {
  SYS_ADMIN: "系统管理员",
  LAB_ADMIN: "实训室管理员",
  TEACHER: "任课教师",
}

export const users: UserAccount[] = [
  { id: 1, username: "admin", real_name: "王金", phone: "13800000001", department: "实训中心", status: 1, role: "SYS_ADMIN" },
  { id: 2, username: "zhangming", real_name: "张明", phone: "13800000002", department: "实训中心", status: 1, role: "LAB_ADMIN" },
  { id: 3, username: "lihua", real_name: "李华", phone: "13800000003", department: "计算机系", status: 1, role: "TEACHER" },
  { id: 4, username: "wangfang", real_name: "王芳", phone: "13800000004", department: "软件工程系", status: 1, role: "TEACHER" },
  { id: 5, username: "chenlei", real_name: "陈磊", phone: "13800000005", department: "网络工程系", status: 0, role: "TEACHER" },
  { id: 6, username: "zhaomin", real_name: "赵敏", phone: "13800000006", department: "计算机系", status: 1, role: "TEACHER" },
  { id: 7, username: "liuyang", real_name: "刘洋", phone: "13800000007", department: "实训中心", status: 1, role: "LAB_ADMIN" },
  { id: 8, username: "zhoujie", real_name: "周杰", phone: "13800000008", department: "软件工程系", status: 1, role: "TEACHER" },
  { id: 9, username: "sunli", real_name: "孙丽", phone: "13800000009", department: "实训中心", status: 1, role: "LAB_ADMIN" },
  { id: 10, username: "wanglei", real_name: "王磊", phone: "13800000010", department: "计算机系", status: 1, role: "TEACHER" },
]

export const roles: RoleInfo[] = [
  {
    id: 1,
    role_code: "SYS_ADMIN",
    role_name: "系统管理员",
    permission_scope: ["dashboard:view", "sys:user", "sys:role", "sys:dict", "sys:log"],
    status: 1,
    remark: "用户与角色管理、字典与操作日志，不直接维护业务台账。",
  },
  {
    id: 2,
    role_code: "LAB_ADMIN",
    role_name: "实训室管理员",
    permission_scope: ["dashboard:view", "lab:write", "equip:write", "borrow:all", "asset:write", "stock:write"],
    status: 1,
    remark: "实训室、设备、资产、耗材全权维护。",
  },
  {
    id: 3,
    role_code: "TEACHER",
    role_name: "任课教师",
    permission_scope: ["dashboard:view", "lab:read", "equip:read", "borrow:self", "stock:read"],
    status: 1,
    remark: "查询台账，办理本人借用归还与查看个人领用。",
  },
]

export const dicts: DictItem[] = [
  { id: 1, dict_type: "equipment_category", dict_code: "computer", dict_name: "计算机设备", sort_order: 1, status: 1, remark: "" },
  { id: 2, dict_type: "equipment_category", dict_code: "network", dict_name: "网络设备", sort_order: 2, status: 1, remark: "" },
  { id: 3, dict_type: "equipment_category", dict_code: "electronics", dict_name: "电子仪器", sort_order: 3, status: 1, remark: "" },
  { id: 4, dict_type: "equipment_category", dict_code: "lab", dict_name: "实验设备", sort_order: 4, status: 1, remark: "" },
  { id: 5, dict_type: "equipment_category", dict_code: "media", dict_name: "多媒体设备", sort_order: 5, status: 1, remark: "" },
  { id: 6, dict_type: "equipment_category", dict_code: "office", dict_name: "办公设备", sort_order: 6, status: 1, remark: "" },
  { id: 7, dict_type: "asset_category", dict_code: "computer", dict_name: "计算机设备", sort_order: 1, status: 1, remark: "" },
  { id: 8, dict_type: "asset_category", dict_code: "network", dict_name: "网络设备", sort_order: 2, status: 1, remark: "" },
  { id: 9, dict_type: "asset_category", dict_code: "electronics", dict_name: "电子仪器", sort_order: 3, status: 1, remark: "" },
  { id: 10, dict_type: "asset_category", dict_code: "office", dict_name: "办公家具", sort_order: 4, status: 1, remark: "" },
]

export const rooms: LabRoom[] = [
  { id: 1, room_code: "LAB-301", room_name: "软件开发实训室", building: "实训楼", floor_no: "3层", capacity: 48, status: "可用", occupancy_info: "计科1班 · Java 实训", remark: "主要承担云计算与虚拟化课程实训" },
  { id: 2, room_code: "LAB-302", room_name: "网络工程实训室", building: "实训楼", floor_no: "3层", capacity: 40, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 3, room_code: "LAB-303", room_name: "Web 前端实训室", building: "实训楼", floor_no: "3层", capacity: 45, status: "可用", occupancy_info: "软件3班 · 前端实训", remark: "" },
  { id: 4, room_code: "LAB-401", room_name: "嵌入式实训室", building: "实训楼", floor_no: "4层", capacity: 36, status: "维修", occupancy_info: "设备检修中，暂停排课", remark: "" },
  { id: 5, room_code: "LAB-402", room_name: "数据库实训室", building: "实训楼", floor_no: "4层", capacity: 42, status: "可用", occupancy_info: "软件3班 · 数据库实训", remark: "" },
  { id: 6, room_code: "LAB-403", room_name: "大数据实训室", building: "实训楼", floor_no: "4层", capacity: 40, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 7, room_code: "LAB-501", room_name: "综合创新实训室", building: "实训楼", floor_no: "5层", capacity: 30, status: "停用", occupancy_info: "暂停开放", remark: "" },
  { id: 8, room_code: "LAB-201", room_name: "计算机基础实训室", building: "教学楼", floor_no: "2层", capacity: 50, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 9, room_code: "LAB-202", room_name: "人工智能实训室", building: "教学楼", floor_no: "2层", capacity: 36, status: "可用", occupancy_info: "计科1班 · AI 实训", remark: "" },
  { id: 10, room_code: "LAB-203", room_name: "信息安全实训室", building: "教学楼", floor_no: "2层", capacity: 38, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 11, room_code: "LAB-101", room_name: "电子工艺实训室", building: "教学楼", floor_no: "1层", capacity: 32, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 12, room_code: "LAB-102", room_name: "物联网实训室", building: "教学楼", floor_no: "1层", capacity: 34, status: "维修", occupancy_info: "空调检修", remark: "" },
]

const namedEquipment: Array<Omit<Equipment, "id">> = [
  { equipment_code: "EQ-2026-001", equipment_name: "台式计算机", category_code: "computer", model_spec: "Dell OptiPlex", room_id: 1, status: "在用", purchase_date: "2024-03-12", unit_price: 4800, remark: "" },
  { equipment_code: "EQ-2026-002", equipment_name: "千兆交换机", category_code: "network", model_spec: "H3C S5120", room_id: 2, status: "闲置", purchase_date: "2023-09-01", unit_price: 2350, remark: "" },
  { equipment_code: "EQ-2026-003", equipment_name: "数字示波器", category_code: "electronics", model_spec: "DS1102", room_id: 4, status: "维修", purchase_date: "2022-11-18", unit_price: 6200, remark: "主板故障" },
  { equipment_code: "EQ-2026-004", equipment_name: "3D 打印机", category_code: "lab", model_spec: "Creality K1", room_id: 7, status: "报废", purchase_date: "2021-05-20", unit_price: 12800, remark: "" },
  { equipment_code: "EQ-2026-005", equipment_name: "投影仪", category_code: "media", model_spec: "EPSON CB-X06", room_id: 3, status: "在用", purchase_date: "2023-02-14", unit_price: 3600, remark: "" },
  { equipment_code: "EQ-2026-006", equipment_name: "便携式笔记本", category_code: "computer", model_spec: "ThinkPad E14", room_id: 2, status: "闲置", purchase_date: "2024-08-08", unit_price: 5499, remark: "" },
  { equipment_code: "EQ-2026-007", equipment_name: "路由器", category_code: "network", model_spec: "华为 AR6120", room_id: 2, status: "在用", purchase_date: "2023-06-06", unit_price: 1280, remark: "" },
  { equipment_code: "EQ-2026-008", equipment_name: "服务器机架", category_code: "computer", model_spec: "42U", room_id: 6, status: "在用", purchase_date: "2022-04-19", unit_price: 8900, remark: "" },
  { equipment_code: "EQ-2026-009", equipment_name: "嵌入式开发板", category_code: "lab", model_spec: "STM32", room_id: 4, status: "闲置", purchase_date: "2025-01-09", unit_price: 680, remark: "" },
  { equipment_code: "EQ-2026-010", equipment_name: "激光打印机", category_code: "office", model_spec: "HP M404", room_id: 8, status: "维修", purchase_date: "2021-10-10", unit_price: 2150, remark: "" },
]

function buildEquipment(): Equipment[] {
  const list: Equipment[] = namedEquipment.map((item, index) => ({ ...item, id: index + 1 }))
  const categories = ["computer", "network", "electronics", "lab", "media", "office"]
  const names = ["教学终端", "实验台主机", "交换模块", "信号发生器", "开发套件", "录播主机", "文件柜终端"]
  const targets: Record<EquipmentStatus, number> = { 在用: 198, 闲置: 64, 维修: 18, 报废: 6 }
  const counts: Record<EquipmentStatus, number> = { 在用: 0, 闲置: 0, 维修: 0, 报废: 0 }
  for (const item of list) counts[item.status] += 1

  let nextId = list.length + 1
  const order: EquipmentStatus[] = ["在用", "闲置", "维修", "报废"]
  for (const status of order) {
    while (counts[status] < targets[status]) {
      const n = nextId
      list.push({
        id: n,
        equipment_code: `EQ-2026-${String(n).padStart(3, "0")}`,
        equipment_name: names[n % names.length],
        category_code: categories[n % categories.length],
        model_spec: `型号-${n}`,
        room_id: ((n - 1) % 12) + 1,
        status,
        purchase_date: `202${n % 5}-0${(n % 8) + 1}-15`,
        unit_price: 800 + (n % 20) * 150,
        remark: "",
      })
      counts[status] += 1
      nextId += 1
    }
  }
  return list
}

export const equipmentSeed = buildEquipment()

export const statusLogsSeed: StatusLog[] = [
  { id: 1, equipment_id: 3, before_status: "维修", after_status: "闲置", change_reason: "主板故障已修复，检测通过", operator_name: "张明", change_time: "2026-12-25 16:12" },
  { id: 2, equipment_id: 3, before_status: "在用", after_status: "维修", change_reason: "开机无显示，送修检测", operator_name: "张明", change_time: "2026-12-18 15:40" },
  { id: 3, equipment_id: 3, before_status: "闲置", after_status: "在用", change_reason: "分配至嵌入式课程实训使用", operator_name: "刘洋", change_time: "2026-10-09 09:05" },
  { id: 4, equipment_id: 3, before_status: "在用", after_status: "闲置", change_reason: "新设备入库登记", operator_name: "张明", change_time: "2026-09-01 14:20" },
]

export const borrowsSeed: BorrowRecord[] = [
  { id: 1, borrow_no: "BR-20261224-006", equipment_id: 1, borrower_id: 6, handler_id: 2, borrow_time: "2026-12-24 09:10", due_time: "2026-12-31 18:00", return_time: null, borrow_status: "借用中", purpose: "课程实训", remark: "" },
  { id: 2, borrow_no: "BR-20261223-005", equipment_id: 2, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-23 14:20", due_time: "2026-12-30 18:00", return_time: null, borrow_status: "借用中", purpose: "网络实验", remark: "" },
  { id: 3, borrow_no: "BR-20261220-002", equipment_id: 6, borrower_id: 8, handler_id: 2, borrow_time: "2026-12-20 10:00", due_time: "2026-12-24 18:00", return_time: null, borrow_status: "借用中", purpose: "课程实训", remark: "" },
  { id: 4, borrow_no: "BR-20261218-007", equipment_id: 3, borrower_id: 4, handler_id: 2, borrow_time: "2026-12-18 08:50", due_time: "2026-12-22 18:00", return_time: null, borrow_status: "借用中", purpose: "课程实训", remark: "" },
  { id: 5, borrow_no: "BR-20261215-003", equipment_id: 5, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-15 13:30", due_time: "2026-12-19 18:00", return_time: null, borrow_status: "借用中", purpose: "课程实训", remark: "" },
  { id: 6, borrow_no: "BR-20261212-004", equipment_id: 7, borrower_id: 6, handler_id: 2, borrow_time: "2026-12-12 09:40", due_time: "2026-12-16 18:00", return_time: "2026-12-16 16:20", borrow_status: "已归还", purpose: "课程实训", remark: "" },
  { id: 7, borrow_no: "BR-20261210-001", equipment_id: 9, borrower_id: 10, handler_id: 2, borrow_time: "2026-12-10 15:00", due_time: "2026-12-12 18:00", return_time: "2026-12-12 17:10", borrow_status: "已归还", purpose: "课程实训", remark: "" },
  { id: 8, borrow_no: "BR-20261208-002", equipment_id: 10, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-08 11:15", due_time: "2026-12-11 18:00", return_time: "2026-12-11 16:40", borrow_status: "已归还", purpose: "课程实训", remark: "" },
]

function fillBorrows(base: BorrowRecord[]): BorrowRecord[] {
  const list = [...base]
  let id = list.length + 1
  // remaining pending borrows to reach 17
  const pendingNeeded = 17 - list.filter((b) => b.borrow_status === "借用中").length
  for (let i = 0; i < pendingNeeded; i += 1) {
    const eqId = 20 + i
    list.push({
      id,
      borrow_no: `BR-2026122${i}-1${String(id).padStart(2, "0")}`,
      equipment_id: eqId,
      borrower_id: 3 + (i % 4),
      handler_id: 2,
      borrow_time: "2026-12-21 09:00",
      due_time: "2026-12-28 18:00",
      return_time: null,
      borrow_status: "借用中",
      purpose: "课程实训",
      remark: "",
    })
    id += 1
  }
  for (let i = 0; i < 29; i += 1) {
    list.push({
      id,
      borrow_no: `BR-202611${String((i % 28) + 1).padStart(2, "0")}-${String(id).padStart(3, "0")}`,
      equipment_id: 40 + i,
      borrower_id: 3 + (i % 5),
      handler_id: 2,
      borrow_time: `2026-11-${String((i % 27) + 1).padStart(2, "0")} 10:00`,
      due_time: `2026-11-${String((i % 27) + 2).padStart(2, "0")} 18:00`,
      return_time: `2026-11-${String((i % 27) + 2).padStart(2, "0")} 16:00`,
      borrow_status: "已归还",
      purpose: "课程实训",
      remark: "",
    })
    id += 1
  }
  return list
}

export const borrowsFilled = fillBorrows(borrowsSeed)

export const assetsSeed: FixedAsset[] = [
  { id: 1, asset_code: "FA-2023-001", asset_name: "服务器机柜", asset_category: "computer", purchase_date: "2023-03-15", department: "实训中心", original_value: 28600, useful_life_years: 5, room_id: 6, remark: "" },
  { id: 2, asset_code: "FA-2021-004", asset_name: "多媒体讲台", asset_category: "office", purchase_date: "2021-09-01", department: "计算机系", original_value: 6800, useful_life_years: 5, room_id: 8, remark: "" },
  { id: 3, asset_code: "FA-2024-012", asset_name: "核心交换机", asset_category: "network", purchase_date: "2024-06-20", department: "网络工程系", original_value: 45000, useful_life_years: 8, room_id: 2, remark: "" },
  { id: 4, asset_code: "FA-2025-007", asset_name: "图形工作站", asset_category: "computer", purchase_date: "2025-02-18", department: "软件工程系", original_value: 18900, useful_life_years: 5, room_id: 3, remark: "" },
  { id: 5, asset_code: "FA-2022-003", asset_name: "数字存储示波器", asset_category: "electronics", purchase_date: "2022-05-10", department: "实训中心", original_value: 12500, useful_life_years: 5, room_id: 4, remark: "" },
]

function fillAssets(base: FixedAsset[]): FixedAsset[] {
  const list = [...base]
  const cats = ["computer", "network", "electronics", "office"]
  const depts = ["实训中心", "计算机系", "软件工程系", "网络工程系"]
  for (let i = list.length + 1; i <= 96; i += 1) {
    const year = 2023 + (i % 4)
    list.push({
      id: i,
      asset_code: `FA-${year}-${String(i).padStart(3, "0")}`,
      asset_name: `固定资产-${i}`,
      asset_category: cats[i % cats.length],
      purchase_date: `${year}-0${(i % 8) + 1}-12`,
      department: depts[i % depts.length],
      original_value: 3000 + i * 120,
      useful_life_years: 5 + (i % 3),
      room_id: ((i - 1) % 12) + 1,
      remark: "",
    })
  }
  return list
}

export const assetsFilled = fillAssets(assetsSeed)

export const inventoriesSeed: InventoryRecord[] = [
  { id: 1, inventory_no: "INV-202612-001", asset_id: 1, inventory_date: "2026-12-20", inventory_result: "正常", inspector_name: "张明", remark: "账实相符" },
  { id: 2, inventory_no: "INV-202612-002", asset_id: 2, inventory_date: "2026-12-20", inventory_result: "损毁", inspector_name: "张明", remark: "台面开裂，建议报修" },
  { id: 3, inventory_no: "INV-202612-003", asset_id: 3, inventory_date: "2026-12-20", inventory_result: "正常", inspector_name: "张明", remark: "账实相符" },
  { id: 4, inventory_no: "INV-202612-004", asset_id: 5, inventory_date: "2026-12-20", inventory_result: "盘亏", inspector_name: "李老师", remark: "现场未找到，待核查" },
]

function fillInventories(base: InventoryRecord[]): InventoryRecord[] {
  const list = [...base]
  const results: InventoryRecord["inventory_result"][] = ["正常", "正常", "正常", "盘盈", "盘亏", "损毁"]
  for (let i = list.length + 1; i <= 96; i += 1) {
    list.push({
      id: i,
      inventory_no: `INV-202612-${String(i).padStart(3, "0")}`,
      asset_id: i,
      inventory_date: "2026-12-20",
      inventory_result: results[i % results.length],
      inspector_name: "张明",
      remark: "",
    })
  }
  return list
}

export const inventoriesFilled = fillInventories(inventoriesSeed)

export const consumablesSeed: Consumable[] = [
  { id: 1, consumable_code: "CS-2026-001", consumable_name: "A4 打印纸", spec_model: "70g · 500 张/包", unit: "包", ref_price: 24.5, current_stock: 4, min_stock_threshold: 10, remark: "" },
  { id: 2, consumable_code: "CS-2026-002", consumable_name: "网线水晶头 RJ45", spec_model: "超五类 · 100 个/盒", unit: "盒", ref_price: 38, current_stock: 35, min_stock_threshold: 50, remark: "" },
  { id: 3, consumable_code: "CS-2026-003", consumable_name: "焊锡丝 0.8mm", spec_model: "含松香 · 100g/卷", unit: "卷", ref_price: 18, current_stock: 2, min_stock_threshold: 5, remark: "" },
  { id: 4, consumable_code: "CS-2026-004", consumable_name: "洞洞板", spec_model: "7×9cm 单面", unit: "片", ref_price: 3.5, current_stock: 120, min_stock_threshold: 30, remark: "" },
  { id: 5, consumable_code: "CS-2026-005", consumable_name: "杜邦线", spec_model: "20cm 公对母 40P", unit: "排", ref_price: 6.8, current_stock: 46, min_stock_threshold: 20, remark: "" },
  { id: 6, consumable_code: "CS-2026-006", consumable_name: "记号笔", spec_model: "黑色油性", unit: "支", ref_price: 2.5, current_stock: 58, min_stock_threshold: 15, remark: "" },
  { id: 7, consumable_code: "CS-2026-007", consumable_name: "扎带", spec_model: "5×150mm 白色", unit: "包", ref_price: 5, current_stock: 32, min_stock_threshold: 10, remark: "" },
]

function fillConsumables(base: Consumable[]): Consumable[] {
  const list = [...base]
  for (let i = list.length + 1; i <= 32; i += 1) {
    list.push({
      id: i,
      consumable_code: `CS-2026-${String(i).padStart(3, "0")}`,
      consumable_name: `实训耗材-${i}`,
      spec_model: "标准规格",
      unit: "件",
      ref_price: 8 + (i % 7),
      current_stock: 20 + (i % 15),
      min_stock_threshold: 10,
      remark: "",
    })
  }
  return list
}

export const consumablesFilled = fillConsumables(consumablesSeed)

export const stockRecordsSeed: StockRecord[] = [
  { id: 1, record_no: "CSIO-202612-001", consumable_id: 1, record_type: "领用出库", quantity: 6, unit_price: 24.5, total_amount: 147, recipient_id: 3, operator_name: "张明", record_time: "2026-12-08 10:12", remark: "Java 实训课打印实验报告" },
  { id: 2, record_no: "CSIO-202612-002", consumable_id: 2, record_type: "入库", quantity: 20, unit_price: 38, total_amount: 760, recipient_id: null, operator_name: "张明", record_time: "2026-12-10 09:00", remark: "学期采购" },
  { id: 3, record_no: "CSIO-202611-003", consumable_id: 3, record_type: "领用出库", quantity: 3, unit_price: 18, total_amount: 54, recipient_id: 4, operator_name: "刘洋", record_time: "2026-11-18 14:20", remark: "焊接实训" },
  { id: 4, record_no: "CSIO-202610-004", consumable_id: 5, record_type: "领用出库", quantity: 8, unit_price: 6.8, total_amount: 54.4, recipient_id: 3, operator_name: "张明", record_time: "2026-10-12 11:00", remark: "物联网实验" },
]

export const logsSeed: OperLog[] = [
  { id: 1, operator_name: "张明", module_name: "设备管理", oper_type: "状态变更", oper_content: "EQ-2026-003 维修 → 闲置", oper_result: "成功", oper_time: "2026-12-25 10:12" },
  { id: 2, operator_name: "张明", module_name: "耗材管理", oper_type: "领用出库", oper_content: "A4 打印纸 出库 2 包", oper_result: "成功", oper_time: "2026-12-25 09:48" },
  { id: 3, operator_name: "王金", module_name: "系统设置", oper_type: "停用", oper_content: "停用账号 chenlei", oper_result: "成功", oper_time: "2026-12-25 09:30" },
  { id: 4, operator_name: "陈磊", module_name: "登录与权限", oper_type: "登录", oper_content: "账号已停用，登录失败", oper_result: "失败", oper_time: "2026-12-25 09:05" },
  { id: 5, operator_name: "李华", module_name: "设备管理", oper_type: "借用登记", oper_content: "BR-20261225-001 借用投影仪", oper_result: "成功", oper_time: "2026-12-25 08:52" },
]
