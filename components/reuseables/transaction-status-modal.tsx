"use client"

import { Dialog } from "@base-ui/react/dialog"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"
import { cn } from "cn"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"

type TransactionStatus = "pending" | "success" | "failed"
type TransactionStatusModalVariant = "compact" | "large"

interface TransactionStatusModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  status: TransactionStatus
  title: string
  description: string
  variant?: TransactionStatusModalVariant
  hash?: string
  estimatedTime?: string
  reason?: string
  explorerHref?: string
  dashboardHref?: string
  onRetry?: () => void
}

const statusIconColor: Record<TransactionStatus, string> = {
  pending: "text-app-primary",
  success: "text-app-green",
  failed: "text-app-red",
}

function TransactionStatusModal({
  open,
  onOpenChange,
  status,
  title,
  description,
  variant = "compact",
  hash,
  estimatedTime,
  reason,
  explorerHref = "#",
  dashboardHref = "/dashboard",
  onRetry,
}: TransactionStatusModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl",
            variant === "large" ? "max-w-md" : "max-w-sm"
          )}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <div
              className={cn(
                "flex size-12 items-center justify-center rounded-full bg-app-light-primary",
                statusIconColor[status]
              )}
            >
              {status === "pending" && <Loader2 className="size-6 animate-spin" />}
              {status === "success" && <CheckCircle2 className="size-6" />}
              {status === "failed" && <XCircle className="size-6" />}
            </div>
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">{title}</Dialog.Title>
            <Dialog.Description className="text-sm text-app-grey-light">{description}</Dialog.Description>

            {hash && (
              <a href={explorerHref} className="text-xs font-medium text-app-primary hover:underline">
                {hash}
              </a>
            )}
            {estimatedTime && status === "pending" && (
              <Text as="p" variant="caption">
                Estimated time: {estimatedTime}
              </Text>
            )}
            {reason && status === "failed" && (
              <Text as="p" variant="caption" className="text-app-red">
                {reason}
              </Text>
            )}

            <div className="mt-2 flex w-full items-center justify-center gap-2">
              {status === "failed" && onRetry && (
                <AppButton variant="outline" onClick={onRetry}>
                  Retry
                </AppButton>
              )}
              {status === "success" && <AppButton render={<a href={dashboardHref} />}>Go to dashboard</AppButton>}
              {status !== "pending" && (
                <AppButton variant="outline" onClick={() => onOpenChange(false)}>
                  Close
                </AppButton>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { TransactionStatusModal }
