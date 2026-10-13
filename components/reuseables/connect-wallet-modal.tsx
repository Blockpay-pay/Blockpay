"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Loader2, ShieldCheck, Wallet, X, XCircle } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"

type ConnectWalletStep = "address" | "challenge" | "success" | "error"

interface ConnectWalletModalProps {
  trigger: React.ReactElement
}

function ConnectWalletModal({ trigger }: ConnectWalletModalProps) {
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState<ConnectWalletStep>("address")
  const [address, setAddress] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  function reset() {
    setStep("address")
    setAddress("")
    setError(null)
  }

  async function handleRequestChallenge() {
    if (!address.trim()) {
      setError("Enter a wallet address to continue.")
      return
    }
    setError(null)
    setStep("challenge")
    try {
      // TODO: replace with the project's real challenge request + signature verification hooks.
      await new Promise((resolve) => setTimeout(resolve, 1200))
      setStep("success")
    } catch {
      setStep("error")
    }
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
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">Connect wallet</Dialog.Title>
            <Dialog.Close className="rounded-full p-1 text-app-grey-light hover:bg-app-light-primary">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {step === "address" && (
            <div className="mt-4 flex flex-col gap-4">
              <Text as="p" variant="small" className="text-app-grey-light">
                Enter your wallet address to receive a sign-in challenge.
              </Text>
              <AppInput
                label="Wallet address"
                name="wallet-address"
                placeholder="G..."
                icon={<Wallet className="size-4" />}
                value={address}
                onValueChange={setAddress}
                error={error ?? undefined}
              />
              <AppButton onClick={handleRequestChallenge}>Request challenge</AppButton>
            </div>
          )}

          {step === "challenge" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="size-8 animate-spin text-app-primary" />
              <Text as="p" variant="small" className="text-app-grey-light">
                Waiting for signature verification...
              </Text>
            </div>
          )}

          {step === "success" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <ShieldCheck className="size-10 text-app-green" />
              <Text as="h4" variant="h4">
                Wallet connected
              </Text>
              <AppButton onClick={() => setOpen(false)}>Done</AppButton>
            </div>
          )}

          {step === "error" && (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <XCircle className="size-10 text-app-red" />
              <Text as="p" variant="small" className="text-app-grey-light">
                We couldn&apos;t verify that wallet. Try again.
              </Text>
              <AppButton variant="outline" onClick={reset}>
                Try again
              </AppButton>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { ConnectWalletModal }
