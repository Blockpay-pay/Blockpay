"use client"

import Link from "next/link"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useTransaction } from "@/lib/api/hooks"
import type { TransactionStatus } from "@/lib/api/schemas"

const statusTone: Record<string, StatusBadgeTone> = {
  SUBMITTED: "blue",
  CONFIRMED: "green",
  FAILED: "red",
}

function toneFor(status: TransactionStatus): StatusBadgeTone {
  return statusTone[status] ?? "grey"
}

interface TransactionDetailProps {
  id: string
}

function TransactionDetail({ id }: TransactionDetailProps) {
  const { data: transaction, isLoading, isError } = useTransaction(id)

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading transaction...
      </Text>
    )
  }

  if (isError || !transaction) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load this transaction.
      </Text>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Transaction #{transaction.id}
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            {transaction.tx_type} &middot; Stellar Testnet
          </Text>
        </div>
        <AppButton render={<Link href="/app/wallet" />} variant="outline" color="#111827" className="rounded-lg">
          Back to wallet
        </AppButton>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          Transfer details
        </Text>
        <StatusBadge label={transaction.status} tone={toneFor(transaction.status)} className="mt-2" />
        <dl className="mt-3 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Transaction hash</dt>
            <dd className="font-mono text-app-dark-purple">{transaction.tx_hash}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Sender</dt>
            <dd className="font-mono text-app-dark-purple">{transaction.sender_wallet}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Recipient</dt>
            <dd className="font-mono text-app-dark-purple">{transaction.recipient_wallet}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Amount</dt>
            <dd className="text-app-dark-purple">{transaction.amount}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Network</dt>
            <dd className="text-app-dark-purple">Stellar Testnet</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Ledger sequence</dt>
            <dd className="text-app-dark-purple">{transaction.ledger_sequence ?? "\u2014"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Ledger closed at</dt>
            <dd className="text-app-dark-purple">{transaction.ledger_closed_at ?? "\u2014"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-app-grey-light">Created</dt>
            <dd className="text-app-dark-purple">{transaction.created_at}</dd>
          </div>
        </dl>
        {transaction.stellar_expert_url && (
          <AppButton
            render={<Link href={transaction.stellar_expert_url} target="_blank" />}
            variant="outline"
            color="#111827"
            className="mt-4 rounded-lg"
          >
            View on Stellar Expert
          </AppButton>
        )}
      </div>
    </div>
  )
}

export { TransactionDetail }

