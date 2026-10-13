"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, TriangleAlert, Wallet } from "lucide-react"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"
import { useUpdateProfile } from "@/lib/api/hooks"
import { connectWallet, WalletKitError } from "@/lib/stellar/wallet-kit"

type ConnectionState = "idle" | "connecting" | "failed"

function ConnectWalletForm() {
  const router = useRouter()
  const updateProfile = useUpdateProfile()
  const [state, setState] = React.useState<ConnectionState>("idle")
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  async function handleConnect() {
    setState("connecting")
    setErrorMessage(null)
    try {
      const address = await connectWallet()
      updateProfile.mutate(
        { stellar_wallet: address },
        {
          onSuccess: () => router.push("/app/overview"),
          onError: () => {
            setState("failed")
            setErrorMessage("Connected to your wallet, but could not save it. Please try again.")
          },
        }
      )
    } catch (error) {
      setState("failed")
      setErrorMessage(error instanceof WalletKitError ? error.message : "Could not connect to your wallet.")
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-white px-6 py-16">
      <Link href="/">
        <Image src={AppImages.logo} alt="Blockpay" width={100} height={100} />
      </Link>

      <div className="w-full max-w-sm rounded-2xl border border-app-grey p-8">
        <Text as="h1" variant="h3" className="text-center">
          {state === "failed" ? "Connection failed" : "Connect your Stellar wallet"}
        </Text>
        <Text as="p" variant="small" className="mt-2 text-center">
          Connect any supported Stellar wallet so BlockPay can read your balance and request payment signatures.
        </Text>

        {state === "failed" && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-app-red bg-app-red/5 p-3">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-app-red" />
            <div>
              <Text as="p" variant="small" className="font-semibold text-app-red">
                Extension error
              </Text>
              <Text as="p" variant="caption" className="mt-0.5 text-app-red/80">
                {errorMessage ?? "Please approve the connection request in your wallet to continue."}
              </Text>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center gap-3 rounded-lg bg-app-grey/20 p-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-app-dark-purple text-white">
            <Wallet className="size-4" />
          </span>
          <div>
            <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
              Stellar Wallet
            </Text>
            <Text as="p" variant="caption">
              Freighter, Albedo, xBull, Lobstr, Ledger &amp; more
            </Text>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          <AppButton
            onClick={handleConnect}
            disabled={state === "connecting"}
            className="w-full rounded-lg bg-app-black hover:bg-app-black/90"
          >
            {state === "connecting" ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Connecting...
              </span>
            ) : state === "failed" ? (
              "Retry Connection"
            ) : (
              "Connect Stellar Wallet"
            )}
          </AppButton>
          <AppButton
            render={<Link href="/app/overview" />}
            variant="outline"
            color="#111827"
            className="w-full rounded-lg"
          >
            Skip for now
          </AppButton>
        </div>

        <Text as="p" variant="caption" className="mt-4 text-center">
          Connecting to Stellar Testnet
        </Text>
      </div>
    </div>
  )
}

export { ConnectWalletForm }

