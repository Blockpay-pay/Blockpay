"use client"

import Link from "next/link"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useNetworkBalance, useProfile, useTransactions } from "@/lib/api/hooks"
import type { TransactionStatus } from "@/lib/api/schemas"

const statusTone: Record<string, StatusBadgeTone> = {
  SUBMITTED: "blue",
  CONFIRMED: "green",
  FAILED: "red",
}

function toneFor(status: TransactionStatus): StatusBadgeTone {
  return statusTone[status] ?? "grey"
}

function WalletOverview() {
  const { data: profile } = useProfile()
  const walletAddress = profile?.stellar_wallet ?? ""
  const { data: balance, isLoading: isBalanceLoading } = useNetworkBalance(walletAddress)
  const { data: transactionsData, isLoading: isTransactionsLoading } = useTransactions()
  const transactions = transactionsData?.results ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Business wallet
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            {profile?.business_name ?? "Your business"} &middot; Stellar Testnet
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <AppButton render={<Link href="/app/wallet/fund" />} variant="outline" color="#111827" className="rounded-lg">
            Receive / fund
          </AppButton>
          <AppButton render={<Link href="/app/wallet/send" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Send USDC
          </AppButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="USDC balance" value={isBalanceLoading ? "..." : `${Number(balance?.usdc_balance ?? 0).toFixed(2)} USDC`} />
        <StatTile label="Network fee balance" value={isBalanceLoading ? "..." : `${Number(balance?.xlm_balance ?? 0).toFixed(2)} XLM`} />
        <StatTile label="Network" value="Stellar Testnet" />
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          Connected wallet
        </Text>
        {walletAddress ? (
          <>
            <StatusBadge label="Connected" tone="green" className="mt-2" />
            <Text as="p" variant="caption" className="mt-2 font-mono">
              Wallet address &middot; {walletAddress}
            </Text>
          </>
        ) : (
          <StatusBadge label="Not connected" tone="grey" className="mt-2" />
        )}
        <Text as="p" variant="small" className="mt-2 text-app-grey-light">
          Blockpay cannot sign without your authorization. Your private keys stay in your wallet.
        </Text>
        <div className="mt-3 flex items-center gap-2">
          <AppButton render={<Link href="/app/wallet/connect" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Manage connection
          </AppButton>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-app-grey bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-app-grey text-xs font-medium text-app-grey-light">
              <th className="px-5 py-3">Transaction</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">Amount</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {isTransactionsLoading ? (
              <tr>
                <td className="px-5 py-3 text-app-grey-light" colSpan={4}>
                  Loading transactions...
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td className="px-5 py-3 text-app-grey-light" colSpan={4}>
                  No transactions yet.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-app-grey last:border-b-0">
                  <td className="px-5 py-3">
                    <Link href={`/app/wallet/transactions/${tx.id}`} className="font-medium text-app-dark-purple hover:underline">
                      {tx.tx_type}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-app-grey-light">{tx.created_at}</td>
                  <td className="px-5 py-3 text-right text-app-dark-purple">{tx.amount}</td>
                  <td className="px-5 py-3">
                    <StatusBadge label={tx.status} tone={toneFor(tx.status)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-app-grey bg-white p-4">
      <Text as="p" variant="caption">
        {label}
      </Text>
      <Text as="p" variant="h3" className="mt-1 text-app-dark-purple">
        {value}
      </Text>
    </div>
  )
}

export { WalletOverview }

