export type RoleCode = "SYS_ADMIN" | "LAB_ADMIN" | "TEACHER"

export type LabStatus = "可用" | "维修" | "停用"
export type EquipmentStatus = "在用" | "闲置" | "维修" | "报废"
export type BorrowStatus = "借用中" | "已归还"
export type InventoryResult = "正常" | "盘盈" | "盘亏" | "损毁"
export type StockType = "入库" | "领用出库"
export type DepreciationHint = "正常使用" | "临近到期" | "已满年限"

export interface UserAccount {
  id: number
  username: string
  real_name: string
  phone: string
  department: string
  status: 0 | 1
  role: RoleCode
}

export interface RoleInfo {
  id: number
  role_code: RoleCode
  role_name: string
  permission_scope: string[]
  status: 0 | 1
  remark: string
}

export interface DictItem {
  id: number
  dict_type: string
  dict_code: string
  dict_name: string
  sort_order: number
  status: 0 | 1
  remark: string
}

export interface OperLog {
  id: number
  operator_name: string
  module_name: string
  oper_type: string
  oper_content: string
  oper_result: "成功" | "失败"
  oper_time: string
}

export interface LabRoom {
  id: number
  room_code: string
  room_name: string
  building: string
  floor_no: string
  capacity: number
  status: LabStatus
  occupancy_info: string
  remark: string
}

export interface Equipment {
  id: number
  equipment_code: string
  equipment_name: string
  category_code: string
  model_spec: string
  room_id: number
  status: EquipmentStatus
  purchase_date: string
  unit_price: number
  remark: string
}

export interface StatusLog {
  id: number
  equipment_id: number
  before_status: EquipmentStatus
  after_status: EquipmentStatus
  change_reason: string
  operator_name: string
  change_time: string
}

export interface BorrowRecord {
  id: number
  borrow_no: string
  equipment_id: number
  borrower_id: number
  handler_id: number
  borrow_time: string
  due_time: string
  return_time: string | null
  borrow_status: BorrowStatus
  purpose: string
  remark: string
}

export interface FixedAsset {
  id: number
  asset_code: string
  asset_name: string
  asset_category: string
  purchase_date: string
  department: string
  original_value: number
  useful_life_years: number
  room_id: number | null
  remark: string
}

export interface InventoryRecord {
  id: number
  inventory_no: string
  asset_id: number
  inventory_date: string
  inventory_result: InventoryResult
  inspector_name: string
  remark: string
}

export interface Consumable {
  id: number
  consumable_code: string
  consumable_name: string
  spec_model: string
  unit: string
  ref_price: number
  current_stock: number
  min_stock_threshold: number
  remark: string
}

export interface StockRecord {
  id: number
  record_no: string
  consumable_id: number
  record_type: StockType
  quantity: number
  unit_price: number
  total_amount: number
  recipient_id: number | null
  operator_name: string
  record_time: string
  remark: string
}

export interface SessionUser {
  id: number
  username: string
  real_name: string
  role: RoleCode
  department: string
}
