"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Info, Wallet } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"
import { useProfile, useUpdateProfile } from "@/lib/api/hooks"
import { connectWallet, WalletKitError } from "@/lib/stellar/wallet-kit"

function ConnectWalletBusiness() {
  const router = useRouter()
  const { data: profile } = useProfile()
  const updateProfile = useUpdateProfile()
  const [walletAddress, setWalletAddress] = React.useState(profile?.stellar_wallet ?? "")
  const [lastSyncedWallet, setLastSyncedWallet] = React.useState(profile?.stellar_wallet ?? "")
  const [connectingWallet, setConnectingWallet] = React.useState(false)
  const [walletConnectError, setWalletConnectError] = React.useState<string | null>(null)

  if (profile?.stellar_wallet && profile.stellar_wallet !== lastSyncedWallet) {
    setLastSyncedWallet(profile.stellar_wallet)
    setWalletAddress(profile.stellar_wallet)
  }

  async function handleConnectWallet() {
    setConnectingWallet(true)
    setWalletConnectError(null)
    try {
      const address = await connectWallet()
      setWalletAddress(address)
    } catch (error) {
      setWalletConnectError(error instanceof WalletKitError ? error.message : "Could not connect to your wallet.")
    } finally {
      setConnectingWallet(false)
    }
  }

  function handleConnect() {
    updateProfile.mutate(
      { stellar_wallet: walletAddress.trim() },
      { onSuccess: () => router.push("/app/wallet") }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Connect your business wallet
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            A wallet is required to read balances and authorize USDC payments.
          </Text>
        </div>
        <AppButton render={<Link href="/app/wallet" />} variant="outline" color="#111827" className="rounded-lg">
          Back to wallet
        </AppButton>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-app-grey bg-app-grey/10 p-3 text-sm text-app-grey-light">
        <Info className="mt-0.5 size-4 shrink-0" />
        <span>Existing payroll and invoice records are unchanged by reconnecting your wallet.</span>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
          Stellar wallet address
        </Text>

        <AppButton
          variant="outline"
          color="#111827"
          disabled={connectingWallet}
          onClick={handleConnectWallet}
          className="w-fit rounded-lg"
        >
          <Wallet className="size-4" />
          {connectingWallet ? "Connecting..." : "Connect a Stellar wallet"}
        </AppButton>
        {walletConnectError && (
          <Text as="p" variant="small" className="mt-2 text-app-red">
            {walletConnectError}
          </Text>
        )}

        <div className="mt-4">
          <AppInput
            label="Wallet address"
            name="wallet-address"
            placeholder="G..."
            value={walletAddress}
            onValueChange={setWalletAddress}
          />
        </div>
        <Text as="p" variant="caption" className="mt-3">
          Switch the wallet to Stellar Testnet before connecting. Never share a seed phrase or private key with
          Blockpay.
        </Text>
        {updateProfile.isError && (
          <Text as="p" variant="small" className="mt-2 text-app-red">
            Could not save this wallet address. Please try again.
          </Text>
        )}
        <AppButton
          disabled={!walletAddress.trim() || updateProfile.isPending}
          onClick={handleConnect}
          className="mt-4 rounded-lg bg-app-black hover:bg-app-black/90"
        >
          {updateProfile.isPending ? "Connecting..." : "Connect wallet"}
        </AppButton>
      </div>
    </div>
  )
}

export { ConnectWalletBusiness }


