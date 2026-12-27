import { useEffect, useId, useRef, type ReactNode } from "react"

import { TextureButton } from "@/components/ui/texture-button"

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="modal-dialog overflow-visible"
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
    >
      <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        <TextureButton type="button" variant="icon" size="icon" aria-label="关闭对话框" onClick={onClose}>
          ×
        </TextureButton>
      </div>
      <div className="px-5 py-4">{children}</div>
      {footer ? <div className="flex justify-end gap-2 border-t px-5 py-4">{footer}</div> : null}
    </dialog>
  )
}
