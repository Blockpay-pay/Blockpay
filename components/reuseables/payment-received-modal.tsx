"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { CheckCircle2 } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"

interface PaymentReceivedModalProps {
  trigger: React.ReactElement
  amount: string
  fromName: string
  toAddress: string
  escrowId: string
  txHash: string
}

function PaymentReceivedModal({ trigger, amount, fromName, toAddress, escrowId, txHash }: PaymentReceivedModalProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-app-light-green text-app-green">
              <CheckCircle2 className="size-6" />
            </div>
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">Payment received</Dialog.Title>
            <Dialog.Description className="text-sm text-app-grey-light">
              You received {amount} from {fromName}.
            </Dialog.Description>
            <dl className="w-full space-y-1.5 rounded-lg border border-app-grey bg-app-light-primary/30 p-3 text-left text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-app-grey-light">To</dt>
                <dd className="truncate text-app-dark-purple">{toAddress}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-app-grey-light">Escrow ID</dt>
                <dd className="truncate text-app-dark-purple">{escrowId}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-app-grey-light">Transaction</dt>
                <dd className="truncate text-app-dark-purple">{txHash}</dd>
              </div>
            </dl>
            <div className="mt-2 flex w-full items-center justify-center gap-2">
              <AppButton variant="outline" render={<a href="#" />}>
                View on explorer
              </AppButton>
              <AppButton render={<a href="/dashboard" />}>Go to dashboard</AppButton>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { PaymentReceivedModal }
