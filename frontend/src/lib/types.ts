export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface UserInfo {
  id: number
  username: string
  realName: string
  roles: string[]
  menus: string[]
  actions: string[]
}

export interface LoginResponse {
  token: string
  user: UserInfo
}

export interface LabRoom {
  id: number
  roomCode: string
  roomName: string
  building: string | null
  floorNo: string
  capacity: number
  status: string
  occupancyInfo: string | null
  remark: string | null
  createdAt: string
  updatedAt: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface DashboardRoomSummary {
  total: number
  available: number
  maintenance: number
  disabled: number
}

export interface DashboardEquipmentSummary {
  total: number
  inUse: number
  idle: number
  repair: number
  scrapped: number
}

export interface DashboardBorrowSummary {
  borrowing: number
  overdue: number
}

export interface DashboardAssetSummary {
  total: number
  originalValueTotal: number
  depreciationDue: number
}

export interface DashboardConsumableSummary {
  total: number
  lowStock: number
}

export interface DashboardSystemSummary {
  totalUsers: number
  enabledUsers: number
  todayOperLogs: number
}

export interface DashboardSummary {
  room: DashboardRoomSummary | null
  equipment: DashboardEquipmentSummary | null
  borrow: DashboardBorrowSummary | null
  asset: DashboardAssetSummary | null
  consumable: DashboardConsumableSummary | null
  system: DashboardSystemSummary | null
}

export interface OverdueBorrowAlert {
  borrowNo: string
  equipmentCode: string
  equipmentName: string
  borrowerName: string
  dueTime: string
  overdueDays: number
}

export interface LowStockAlert {
  consumableCode: string
  consumableName: string
  currentStock: number
  minStockThreshold: number
  unit: string
}

export interface DashboardAlerts {
  overdueBorrows: OverdueBorrowAlert[]
  overdueBorrowTotal: number
  lowStockItems: LowStockAlert[]
  lowStockTotal: number
}

export interface EquipmentItem {
  equipmentCode: string
  equipmentName: string
  status: string
}

export interface LabRoomDetail extends LabRoom {
  devices: EquipmentItem[]
}

export interface LabRoomCreatePayload {
  room_code: string
  room_name: string
  building: string | null
  floor_no: string
  capacity: number
  status: string
  occupancy_info: string | null
  remark: string | null
}

export type LabRoomUpdatePayload = Omit<LabRoomCreatePayload, 'status'>

export interface DictItem {
  id: number
  dictType: string
  dictCode: string
  dictName: string
  sortOrder: number
  status: number
  remark: string | null
  createdAt: string
}

export interface Equipment {
  id: number
  equipmentCode: string
  equipmentName: string
  categoryCode: string
  categoryName: string | null
  modelSpec: string | null
  roomId: number
  roomName: string | null
  status: string
  purchaseDate: string | null
  unitPrice: number
  remark: string | null
  createdAt: string
  updatedAt: string
}

export interface CurrentBorrow {
  borrowerName: string | null
  borrowTime: string
  dueTime: string
}

export interface EquipmentDetail extends Equipment {
  currentBorrow: CurrentBorrow | null
}

export interface EquipmentStatusLog {
  id: number
  equipmentId: number
  beforeStatus: string
  afterStatus: string
  changeReason: string
  operatorId: number | null
  operatorName: string
  changeTime: string
}

export interface EquipmentCreatePayload {
  equipment_code: string
  equipment_name: string
  category_code: string
  model_spec: string | null
  room_id: number
  unit_price: number
  purchase_date: string | null
  remark: string | null
}

export type EquipmentUpdatePayload = EquipmentCreatePayload

export interface BorrowRecord {
  id: number
  borrowNo: string
  equipmentId: number
  equipmentCode: string | null
  equipmentName: string | null
  borrowerId: number
  borrowerName: string | null
  handlerId: number | null
  handlerName: string | null
  borrowTime: string
  dueTime: string
  returnTime: string | null
  borrowStatus: string
  purpose: string | null
  remark: string | null
  overdue: boolean
}

export interface BorrowCreatePayload {
  equipmentId: number
  dueTime: string
  purpose: string | null
  remark?: string | null
  borrowerUsername?: string
}

export interface FixedAsset {
  id: number
  assetCode: string
  assetName: string
  assetCategory: string
  categoryName: string | null
  purchaseDate: string
  purchaseYear: number
  department: string
  originalValue: number
  usefulLifeYears: number
  roomId: number | null
  roomName: string | null
  remark: string | null
  usedYears: number
  remainingValue: number
  depreciationTip: string | null
  createdAt: string
  updatedAt: string
}

export interface AssetInventory {
  id: number
  inventoryNo: string
  assetId: number
  assetCode: string | null
  assetName: string | null
  inventoryDate: string
  inventoryResult: string
  inspectorId: number | null
  inspectorName: string
  remark: string | null
  createdAt: string
}

export interface FixedAssetDetail extends FixedAsset {
  inventories: AssetInventory[]
}

export interface FixedAssetPayload {
  asset_code: string
  asset_name: string
  asset_category: string
  purchase_date: string
  department: string
  original_value: number
  useful_life_years: number
  room_id: number | null
  remark: string | null
}

export interface AssetInventoryCreatePayload {
  assetId: number
  inventoryDate: string
  inventoryResult: string
  remark: string | null
}

export interface AssetCategoryStat {
  categoryCode: string
  categoryName: string
  count: number
  originalValueTotal: number
}

export interface AssetYearStat {
  purchaseYear: number
  count: number
  originalValueTotal: number
}

export interface AssetDepartmentStat {
  department: string
  count: number
  originalValueTotal: number
}

export interface FixedAssetStatistics {
  byCategory: AssetCategoryStat[]
  byYear: AssetYearStat[]
  byDepartment: AssetDepartmentStat[]
}

export interface Consumable {
  id: number
  consumableCode: string
  consumableName: string
  specModel: string | null
  unit: string
  refPrice: number
  currentStock: number
  minStockThreshold: number
  lowStock: boolean
  remark: string | null
  createdAt: string
  updatedAt: string
}

export interface ConsumablePayload {
  consumable_code: string
  consumable_name: string
  spec_model: string | null
  unit: string
  ref_price: number
  min_stock_threshold: number
  remark: string | null
}

export interface ConsumableStockInPayload {
  consumableId: number
  quantity: number
  unitPrice: number | null
  remark: string | null
}

export interface ConsumableStockOutPayload {
  consumableId: number
  quantity: number
  recipientUsername?: string
  remark: string | null
}

export interface ConsumableStockRecord {
  id: number
  recordNo: string
  consumableId: number
  consumableCode: string | null
  consumableName: string | null
  unit: string | null
  recordType: string
  quantity: number
  unitPrice: number
  totalAmount: number
  recipientId: number | null
  recipientName: string | null
  operatorId: number | null
  operatorName: string
  recordTime: string
  remark: string | null
}

export interface ConsumableMonthlyStat {
  month: number
  outboundQuantity: number
  outboundAmount: number
  inboundAmount: number
}

export interface SysUser {
  id: number
  username: string
  realName: string
  phone: string | null
  department: string | null
  status: number
  roleCode: string | null
  roleName: string | null
  createdAt: string
}

export interface SysUserCreatePayload {
  username: string
  password: string
  realName: string
  phone: string | null
  department: string | null
  roleCode: string
}

export interface SysUserUpdatePayload {
  realName: string
  phone: string | null
  department: string | null
  roleCode: string
}

export interface SysUserStatusPayload {
  status: 0 | 1
}

export interface ChangePasswordPayload {
  oldPassword?: string
  newPassword: string
}

export interface SysRolePermission {
  id: number
  roleCode: string
  roleName: string
  status: number
  menus: string[]
  actions: string[]
  maxMenus: string[]
  maxActions: string[]
}

export interface RolePermissionPayload {
  menus: string[]
  actions: string[]
}

export interface SysDictCreatePayload {
  dict_type: string
  dict_code: string
  dict_name: string
  sort_order: number
  status: number
  remark: string | null
}

export interface SysDictUpdatePayload {
  dict_name?: string
  sort_order?: number
  status?: number
  remark?: string
}

export interface OperLog {
  id: number
  operatorId: number | null
  operatorName: string
  moduleName: string
  operType: string
  operContent: string
  requestIp: string | null
  operResult: string
  operTime: string
}
