"use client"

import Link from "next/link"
import { Info, QrCode } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"
import { useProfile } from "@/lib/api/hooks"

function ReceiveFundWallet() {
  const { data: profile } = useProfile()
  const walletAddress = profile?.stellar_wallet ?? "No wallet connected"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Receive &amp; fund wallet
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Add test USDC for payroll and XLM for network fees.
          </Text>
        </div>
        <AppButton render={<Link href="/app/wallet" />} variant="outline" color="#111827" className="rounded-lg">
          Back to wallet
        </AppButton>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-app-dark-orange bg-app-light-orange p-3 text-sm text-app-dark-orange">
        <Info className="mt-0.5 size-4 shrink-0" />
        <span>Stellar Testnet only. Never send real mainnet USDC or XLM to this wallet.</span>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          {profile?.business_name ?? "Your business"} &middot; Receive details
        </Text>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex size-28 shrink-0 items-center justify-center rounded-xl border border-app-grey bg-app-grey/10 text-app-grey-light">
            <QrCode className="size-12" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Text as="p" variant="small" className="font-medium text-app-dark-purple">
              Wallet address
            </Text>
            <div className="w-fit rounded-lg border border-app-grey bg-white px-3 py-2 font-mono text-sm text-app-dark-purple">
              {walletAddress}
            </div>
            <Text as="p" variant="caption" className="mt-1">
              Network &middot; Stellar Testnet
            </Text>
            <Text as="p" variant="caption">
              Assets &middot; USDC principal &middot; XLM fee balance
            </Text>
            <div className="mt-2 flex items-center gap-2">
              <AppButton variant="outline" color="#111827" className="rounded-lg">
                Copy wallet address
              </AppButton>
            </div>
          </div>
        </div>
        <Text as="p" variant="caption" className="mt-4">
          Always confirm the network with the sender. A USDC trustline must exist on the receiving account.
        </Text>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          Need test funds?
        </Text>
        <Text as="p" variant="small" className="mt-1 text-app-grey-light">
          Use the Stellar Testnet faucet for XLM, then fund USDC from a supported test issuer. Test assets have no
          monetary value.
        </Text>
      </div>
    </div>
  )
}

export { ReceiveFundWallet }

