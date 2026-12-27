import type {
  BorrowRecord,
  Consumable,
  DictItem,
  Equipment,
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

export function userLabel(id: number) {
  return `用户 ${String(id).padStart(2, "0")}`
}

export function accountLabel(id: number) {
  return `账号 ${String.fromCharCode(64 + id)}`
}

export const users: UserAccount[] = [
  { id: 1, username: "账号 A", real_name: "用户 01", phone: "", department: "部门 A", status: 1, role: "SYS_ADMIN" },
  { id: 2, username: "账号 B", real_name: "用户 02", phone: "", department: "部门 A", status: 1, role: "LAB_ADMIN" },
  { id: 3, username: "账号 C", real_name: "用户 03", phone: "", department: "部门 B", status: 1, role: "TEACHER" },
  { id: 4, username: "账号 D", real_name: "用户 04", phone: "", department: "部门 B", status: 1, role: "TEACHER" },
  { id: 5, username: "账号 E", real_name: "用户 05", phone: "", department: "部门 C", status: 0, role: "TEACHER" },
]

export const roles: RoleInfo[] = [
  {
    id: 1,
    role_code: "SYS_ADMIN",
    role_name: "系统管理员",
    permission_scope: ["看板", "用户", "角色", "字典", "日志"],
    status: 1,
    remark: "维护账号、角色、字典与日志。",
  },
  {
    id: 2,
    role_code: "LAB_ADMIN",
    role_name: "实训室管理员",
    permission_scope: ["看板", "实训室", "设备", "借用", "资产", "耗材"],
    status: 1,
    remark: "维护业务台账并办理出入库。",
  },
  {
    id: 3,
    role_code: "TEACHER",
    role_name: "任课教师",
    permission_scope: ["看板", "查询", "本人借用", "库存查询"],
    status: 1,
    remark: "查询台账，办理本人借用。",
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
  { id: 1, room_code: "LAB-301", room_name: "软件开发实训室", building: "实训楼", floor_no: "3层", capacity: 48, status: "可用", occupancy_info: "课程使用中", remark: "" },
  { id: 2, room_code: "LAB-302", room_name: "网络工程实训室", building: "实训楼", floor_no: "3层", capacity: 40, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 3, room_code: "LAB-303", room_name: "前端实训室", building: "实训楼", floor_no: "3层", capacity: 45, status: "可用", occupancy_info: "课程使用中", remark: "" },
  { id: 4, room_code: "LAB-401", room_name: "嵌入式实训室", building: "实训楼", floor_no: "4层", capacity: 36, status: "维修", occupancy_info: "暂停排课", remark: "" },
  { id: 5, room_code: "LAB-402", room_name: "数据库实训室", building: "实训楼", floor_no: "4层", capacity: 42, status: "可用", occupancy_info: "当前空闲", remark: "" },
  { id: 6, room_code: "LAB-501", room_name: "综合创新实训室", building: "实训楼", floor_no: "5层", capacity: 30, status: "停用", occupancy_info: "暂停开放", remark: "" },
]

export const equipmentSeed: Equipment[] = [
  { id: 1, equipment_code: "EQ-2026-001", equipment_name: "台式计算机", category_code: "computer", model_spec: "教学主机", room_id: 1, status: "在用", purchase_date: "2024-03-12", unit_price: 4800, remark: "" },
  { id: 2, equipment_code: "EQ-2026-002", equipment_name: "千兆交换机", category_code: "network", model_spec: "接入交换", room_id: 2, status: "在用", purchase_date: "2023-09-01", unit_price: 2350, remark: "" },
  { id: 3, equipment_code: "EQ-2026-003", equipment_name: "数字示波器", category_code: "electronics", model_spec: "双通道", room_id: 4, status: "维修", purchase_date: "2022-11-18", unit_price: 6200, remark: "" },
  { id: 4, equipment_code: "EQ-2026-004", equipment_name: "3D 打印机", category_code: "lab", model_spec: "桌面型", room_id: 6, status: "报废", purchase_date: "2021-05-20", unit_price: 12800, remark: "" },
  { id: 5, equipment_code: "EQ-2026-005", equipment_name: "投影仪", category_code: "media", model_spec: "教室投影", room_id: 3, status: "在用", purchase_date: "2023-02-14", unit_price: 3600, remark: "" },
  { id: 6, equipment_code: "EQ-2026-006", equipment_name: "便携式笔记本", category_code: "computer", model_spec: "移动终端", room_id: 2, status: "闲置", purchase_date: "2024-08-08", unit_price: 5499, remark: "" },
  { id: 7, equipment_code: "EQ-2026-007", equipment_name: "路由器", category_code: "network", model_spec: "实验路由", room_id: 2, status: "闲置", purchase_date: "2023-06-06", unit_price: 1280, remark: "" },
  { id: 8, equipment_code: "EQ-2026-008", equipment_name: "激光打印机", category_code: "office", model_spec: "黑白激光", room_id: 5, status: "闲置", purchase_date: "2021-10-10", unit_price: 2150, remark: "" },
]

export const statusLogsSeed: StatusLog[] = [
  { id: 1, equipment_id: 3, before_status: "在用", after_status: "维修", change_reason: "开机无显示，送修检测", operator_name: "实训室管理员", change_time: "2026-12-18 15:40" },
  { id: 2, equipment_id: 1, before_status: "闲置", after_status: "在用", change_reason: "课程开始前完成领用", operator_name: "实训室管理员", change_time: "2026-12-24 09:00" },
]

export const borrowsFilled: BorrowRecord[] = [
  { id: 1, borrow_no: "BR-20261224-006", equipment_id: 1, borrower_id: 4, handler_id: 2, borrow_time: "2026-12-24 09:10", due_time: "2026-12-31 18:00", return_time: null, borrow_status: "借用中", purpose: "课程使用", remark: "" },
  { id: 2, borrow_no: "BR-20261223-005", equipment_id: 2, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-23 14:20", due_time: "2026-12-30 18:00", return_time: null, borrow_status: "借用中", purpose: "实验使用", remark: "" },
  { id: 3, borrow_no: "BR-20261215-003", equipment_id: 5, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-15 13:30", due_time: "2026-12-19 18:00", return_time: null, borrow_status: "借用中", purpose: "课程使用", remark: "" },
  { id: 4, borrow_no: "BR-20261212-004", equipment_id: 7, borrower_id: 4, handler_id: 2, borrow_time: "2026-12-12 09:40", due_time: "2026-12-16 18:00", return_time: "2026-12-16 16:20", borrow_status: "已归还", purpose: "课程使用", remark: "" },
  { id: 5, borrow_no: "BR-20261210-001", equipment_id: 8, borrower_id: 3, handler_id: 2, borrow_time: "2026-12-10 15:00", due_time: "2026-12-12 18:00", return_time: "2026-12-12 17:10", borrow_status: "已归还", purpose: "课程使用", remark: "" },
]

export const assetsFilled: FixedAsset[] = [
  { id: 1, asset_code: "FA-2023-001", asset_name: "服务器机柜", asset_category: "computer", purchase_date: "2023-03-15", department: "部门 A", original_value: 28600, useful_life_years: 5, room_id: 1, remark: "" },
  { id: 2, asset_code: "FA-2021-004", asset_name: "多媒体讲台", asset_category: "office", purchase_date: "2021-09-01", department: "部门 B", original_value: 6800, useful_life_years: 5, room_id: 3, remark: "" },
  { id: 3, asset_code: "FA-2024-012", asset_name: "核心交换机", asset_category: "network", purchase_date: "2024-06-20", department: "部门 B", original_value: 45000, useful_life_years: 8, room_id: 2, remark: "" },
  { id: 4, asset_code: "FA-2025-007", asset_name: "图形工作站", asset_category: "computer", purchase_date: "2025-02-18", department: "部门 C", original_value: 18900, useful_life_years: 5, room_id: 3, remark: "" },
  { id: 5, asset_code: "FA-2022-003", asset_name: "数字存储示波器", asset_category: "electronics", purchase_date: "2022-05-10", department: "部门 A", original_value: 12500, useful_life_years: 5, room_id: 4, remark: "" },
  { id: 6, asset_code: "FA-2024-018", asset_name: "实验台电源", asset_category: "electronics", purchase_date: "2024-11-02", department: "部门 A", original_value: 4200, useful_life_years: 6, room_id: 4, remark: "" },
]

export const inventoriesFilled: InventoryRecord[] = [
  { id: 1, inventory_no: "INV-202612-001", asset_id: 1, inventory_date: "2026-12-20", inventory_result: "正常", inspector_name: "用户 02", remark: "账实相符" },
  { id: 2, inventory_no: "INV-202612-002", asset_id: 2, inventory_date: "2026-12-20", inventory_result: "损毁", inspector_name: "用户 02", remark: "台面开裂" },
  { id: 3, inventory_no: "INV-202612-003", asset_id: 3, inventory_date: "2026-12-20", inventory_result: "正常", inspector_name: "用户 02", remark: "账实相符" },
  { id: 4, inventory_no: "INV-202612-004", asset_id: 5, inventory_date: "2026-12-20", inventory_result: "盘亏", inspector_name: "用户 02", remark: "现场未找到" },
]

export const consumablesFilled: Consumable[] = [
  { id: 1, consumable_code: "CS-2026-001", consumable_name: "A4 打印纸", spec_model: "70g", unit: "包", ref_price: 24.5, current_stock: 4, min_stock_threshold: 10, remark: "" },
  { id: 2, consumable_code: "CS-2026-002", consumable_name: "网线水晶头", spec_model: "超五类", unit: "盒", ref_price: 38, current_stock: 35, min_stock_threshold: 50, remark: "" },
  { id: 3, consumable_code: "CS-2026-003", consumable_name: "焊锡丝", spec_model: "0.8mm", unit: "卷", ref_price: 18, current_stock: 2, min_stock_threshold: 5, remark: "" },
  { id: 4, consumable_code: "CS-2026-004", consumable_name: "洞洞板", spec_model: "单面", unit: "片", ref_price: 3.5, current_stock: 120, min_stock_threshold: 30, remark: "" },
  { id: 5, consumable_code: "CS-2026-005", consumable_name: "杜邦线", spec_model: "40P", unit: "排", ref_price: 6.8, current_stock: 46, min_stock_threshold: 20, remark: "" },
  { id: 6, consumable_code: "CS-2026-006", consumable_name: "记号笔", spec_model: "黑色", unit: "支", ref_price: 2.5, current_stock: 58, min_stock_threshold: 15, remark: "" },
]

export const stockRecordsSeed: StockRecord[] = [
  { id: 1, record_no: "CSIO-202612-001", consumable_id: 1, record_type: "领用出库", quantity: 6, unit_price: 24.5, total_amount: 147, recipient_id: 3, operator_name: "实训室管理员", record_time: "2026-12-08 10:12", remark: "课程打印" },
  { id: 2, record_no: "CSIO-202612-002", consumable_id: 2, record_type: "入库", quantity: 20, unit_price: 38, total_amount: 760, recipient_id: null, operator_name: "实训室管理员", record_time: "2026-12-10 09:00", remark: "常规补货" },
  { id: 3, record_no: "CSIO-202611-003", consumable_id: 3, record_type: "领用出库", quantity: 3, unit_price: 18, total_amount: 54, recipient_id: 4, operator_name: "实训室管理员", record_time: "2026-11-18 14:20", remark: "焊接实验" },
]

export const logsSeed: OperLog[] = [
  { id: 1, operator_name: "实训室管理员", module_name: "设备管理", oper_type: "状态变更", oper_content: "EQ-2026-003 转为维修", oper_result: "成功", oper_time: "2026-12-25 10:12" },
  { id: 2, operator_name: "实训室管理员", module_name: "耗材管理", oper_type: "领用出库", oper_content: "A4 打印纸出库 2 包", oper_result: "成功", oper_time: "2026-12-25 09:48" },
  { id: 3, operator_name: "系统管理员", module_name: "系统设置", oper_type: "停用", oper_content: "停用账号 E", oper_result: "成功", oper_time: "2026-12-25 09:30" },
  { id: 4, operator_name: "任课教师", module_name: "设备管理", oper_type: "借用登记", oper_content: "借用投影仪", oper_result: "成功", oper_time: "2026-12-25 08:52" },
]
