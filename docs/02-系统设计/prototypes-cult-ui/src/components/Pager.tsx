import { TextureButton } from "@/components/ui/texture-button"

export function Pager({
  total,
  page,
  pageSize,
  onPage,
}: {
  total: number
  page: number
  pageSize: number
  onPage: (page: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p>
        共 {total} 条记录 · 第 {page} / {pages} 页
      </p>
      <div className="flex items-center gap-2">
        <TextureButton type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          上一页
        </TextureButton>
        <TextureButton type="button" variant="secondary" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          下一页
        </TextureButton>
      </div>
    </div>
  )
}

export function paginate<T>(list: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}
