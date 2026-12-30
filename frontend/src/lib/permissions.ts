export const MENU_LABELS: Record<string, string> = {
  dashboard: '首页看板',
  system: '系统设置',
  room: '实训室管理',
  equipment: '设备台账',
  borrow: '借用归还',
  asset: '固定资产',
  consumable: '耗材',
}

export const ACTION_LABELS: Record<string, string> = {
  view: '查看',
  add: '新增',
  edit: '编辑',
  delete: '删除',
  export: '导出',
  audit: '审计（查看操作日志）',
  borrow: '登记借用',
  return: '归还',
  inventory: '盘点',
  stock: '入库 / 出库',
}

export function getMenuLabel(code: string): string {
  return MENU_LABELS[code] ?? code
}

export function getActionLabel(code: string): string {
  return ACTION_LABELS[code] ?? code
}
