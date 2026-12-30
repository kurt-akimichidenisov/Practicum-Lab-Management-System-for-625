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
