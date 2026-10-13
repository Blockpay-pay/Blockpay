"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Loader2, ShieldCheck, X } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"
import type { CreateBountyPayload } from "@/lib/api/types"

type FundEscrowStep = "prepare" | "sign" | "publishing" | "complete"

interface FundEscrowModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  bountyPayload: CreateBountyPayload
  platformFeePercent: number
}

function FundEscrowModal({ open, onOpenChange, bountyPayload, platformFeePercent }: FundEscrowModalProps) {
  const [step, setStep] = React.useState<FundEscrowStep>("prepare")
  const [signedXdr, setSignedXdr] = React.useState("")

  // Reset the workflow whenever the modal transitions from closed to open.
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setStep("prepare")
      setSignedXdr("")
    }
  }

  async function handlePrepare() {
    // TODO: replace with the project's real escrow transaction preparation hook.
    await new Promise((resolve) => setTimeout(resolve, 800))
    setStep("sign")
  }

  async function handlePublish() {
    setStep("publishing")
    // TODO: replace with the project's real publish-bounty hook using the signed XDR.
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setStep("complete")
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">Fund escrow</Dialog.Title>
            <Dialog.Close className="rounded-full p-1 text-app-grey-light hover:bg-app-light-primary">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {step === "prepare" && (
            <div className="mt-4 flex flex-col gap-4">
              <Text as="p" variant="small" className="text-app-grey-light">
                {bountyPayload.title} — reward {bountyPayload.reward}. Platform fee: {platformFeePercent}%.
              </Text>
              <AppButton onClick={handlePrepare}>Prepare transaction</AppButton>
            </div>
          )}

          {step === "sign" && (
            <div className="mt-4 flex flex-col gap-4">
              <AppInput
                label="Signed XDR"
                name="signed-xdr"
                placeholder="Paste the signed transaction XDR"
                value={signedXdr}
                onValueChange={setSignedXdr}
              />
              <AppButton disabled={!signedXdr.trim()} onClick={handlePublish}>
                Publish bounty
              </AppButton>
            </div>
          )}

          {step === "publishing" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="size-8 animate-spin text-app-primary" />
              <Text as="p" variant="small" className="text-app-grey-light">
                Publishing your bounty...
              </Text>
            </div>
          )}

          {step === "complete" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <ShieldCheck className="size-10 text-app-green" />
              <Text as="h4" variant="h4">
                Bounty funded
              </Text>
              <AppButton onClick={() => onOpenChange(false)}>Done</AppButton>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { FundEscrowModal }
