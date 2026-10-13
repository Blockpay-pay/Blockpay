"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Loader2, ShieldCheck, X } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"
import type { Bounty } from "@/lib/bounties"

type ClaimStep = "network" | "confirm" | "processing" | "complete"

interface ClaimBountyModalProps {
  trigger: React.ReactElement
  bounty: Bounty
}

function ClaimBountyModal({ trigger, bounty }: ClaimBountyModalProps) {
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState<ClaimStep>("network")

  function reset() {
    setStep("network")
  }

  async function handleConfirmClaim() {
    setStep("processing")
    // TODO: replace with the project's real claim mutation + authenticated wallet state.
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setStep("complete")
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">Claim bounty</Dialog.Title>
            <Dialog.Close className="rounded-full p-1 text-app-grey-light hover:bg-app-light-primary">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {step === "network" && (
            <div className="mt-4 flex flex-col gap-3">
              <Text as="p" variant="small" className="text-app-grey-light">
                {bounty.title} pays {bounty.reward}. Make sure your wallet is on the right network.
              </Text>
              {/* Advances the UI only; it does not switch a connected wallet's network. */}
              <AppButton variant="outline" onClick={() => setStep("confirm")}>
                Switch to Testnet
              </AppButton>
              <AppButton onClick={() => setStep("confirm")}>Continue</AppButton>
            </div>
          )}

          {step === "confirm" && (
            <div className="mt-4 flex flex-col gap-4">
              <Text as="p" variant="small" className="text-app-grey-light">
                Confirm you want to claim &ldquo;{bounty.title}&rdquo; for {bounty.reward}.
              </Text>
              <AppButton onClick={handleConfirmClaim}>Confirm claim</AppButton>
            </div>
          )}

          {step === "processing" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="size-8 animate-spin text-app-primary" />
              <Text as="p" variant="small" className="text-app-grey-light">
                Submitting your claim...
              </Text>
            </div>
          )}

          {step === "complete" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <ShieldCheck className="size-10 text-app-green" />
              <Text as="h4" variant="h4">
                Bounty claimed
              </Text>
              <AppButton onClick={() => setOpen(false)}>Done</AppButton>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { ClaimBountyModal }
