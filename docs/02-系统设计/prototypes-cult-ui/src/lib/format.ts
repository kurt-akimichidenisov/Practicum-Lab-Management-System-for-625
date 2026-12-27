export const PROTOTYPE_NOW = new Date("2026-12-25T10:30:00")

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—"
  return value.replace("T", " ").slice(0, 16)
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  return value.slice(0, 10)
}

export function formatMoney(value: number) {
  return `¥ ${value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function daysBetween(from: Date, to: Date) {
  const ms = to.getTime() - from.getTime()
  return Math.max(0, Math.ceil(ms / 86_400_000))
}

export function yearsElapsed(purchaseDate: string, now = PROTOTYPE_NOW) {
  const start = new Date(`${purchaseDate}T00:00:00`)
  return (now.getTime() - start.getTime()) / (365.25 * 86_400_000)
}
