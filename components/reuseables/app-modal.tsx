"use client"

import type { ReactElement, ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { cn } from "cn"

interface AppModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: ReactElement
  title?: string
  description?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  className?: string
  showCloseButton?: boolean
}

function AppModal({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  footer,
  children,
  className,
  showCloseButton = true,
}: AppModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl",
            className
          )}
        >
          {(title || description || showCloseButton) && (
            <div className="flex items-start justify-between gap-4">
              <div>
                {title && <Dialog.Title className="text-lg font-semibold text-app-dark-purple">{title}</Dialog.Title>}
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-app-grey-light">{description}</Dialog.Description>
                )}
              </div>
              {showCloseButton && (
                <Dialog.Close className="rounded-full p-1 text-app-grey-light hover:bg-app-light-primary">
                  <X className="size-4" />
                </Dialog.Close>
              )}
            </div>
          )}
          {children && <div className="mt-4">{children}</div>}
          {footer && <div className="mt-6 flex items-center justify-end gap-2">{footer}</div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { AppModal }
