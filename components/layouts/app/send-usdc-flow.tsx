"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Info } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { Text } from "@/components/reuseables/text"
import { useNetworkInfo, useRecipients, useVerifyTransaction } from "@/lib/api/hooks"
import { connectWallet, signTransactionWithWallet, WalletKitError } from "@/lib/stellar/wallet-kit"
import { buildUsdcPaymentTransaction, submitSignedTransaction } from "@/lib/stellar/payments"

function SendUsdcFlow() {
  const router = useRouter()
  const { data: recipientsData } = useRecipients()
  const recipients = recipientsData?.results ?? []
  const { data: networkInfo } = useNetworkInfo()
  const verifyTransaction = useVerifyTransaction()

  const [recipientId, setRecipientId] = React.useState("")
  const [destination, setDestination] = React.useState("")
  const [amount, setAmount] = React.useState("")
  const [txHash, setTxHash] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const [sendError, setSendError] = React.useState<string | null>(null)

  const recipient = recipients.find((candidate) => String(candidate.id) === recipientId)

  function handleSelectRecipient(id: string) {
    setRecipientId(id)
    const selected = recipients.find((candidate) => String(candidate.id) === id)
    if (selected) setDestination(selected.stellar_address)
  }

  async function handleSignAndSend() {
    if (!networkInfo || !destination.trim() || !amount.trim()) return
    setSending(true)
    setSendError(null)
    try {
      const address = await connectWallet()
      const xdr = await buildUsdcPaymentTransaction({
        network: networkInfo,
        sourcePublicKey: address,
        recipients: [{ destination: destination.trim(), amount: amount.trim() }],
      })
      const signedXdr = await signTransactionWithWallet(xdr, address, networkInfo.network_passphrase)
      const hash = await submitSignedTransaction({ network: networkInfo, signedXdr })
      verifyTransaction.mutate(
        { tx_hash: hash },
        { onSuccess: (transaction) => router.push(`/app/wallet/transactions/${transaction.id}`) }
      )
    } catch (error) {
      setSendError(error instanceof WalletKitError ? error.message : "Could not sign or submit this payment.")
    } finally {
      setSending(false)
    }
  }

  function handleVerifyManualHash() {
    if (!txHash.trim()) return
    verifyTransaction.mutate(
      { tx_hash: txHash.trim() },
      { onSuccess: (transaction) => router.push(`/app/wallet/transactions/${transaction.id}`) }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Text as="h1" variant="h2" className="text-app-primary-dark">
          Send USDC
        </Text>
        <Text as="p" variant="small" className="mt-1 text-app-grey-light">
          Build, sign and submit the transfer with your connected Stellar wallet.
        </Text>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
          Recipient &amp; amount
        </Text>
        <AppSelect
          label="Recipient (optional)"
          options={recipients.map((candidate) => ({ label: `${candidate.name} \u00b7 ${candidate.role_type}`, value: String(candidate.id) }))}
          value={recipientId}
          onValueChange={handleSelectRecipient}
        />
        {recipient && (
          <Text as="p" variant="caption" className="mt-1.5 font-mono">
            {recipient.stellar_address}
          </Text>
        )}

        <div className="mt-4">
          <AppInput
            label="Destination wallet *"
            name="destination"
            placeholder="G..."
            value={destination}
            onValueChange={setDestination}
          />
        </div>
        <div className="mt-4">
          <AppInput label="Amount (USDC) *" name="amount" placeholder="100.00" value={amount} onValueChange={setAmount} />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-app-grey bg-app-grey/10 p-3 text-sm text-app-grey-light">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>Connect any supported Stellar wallet to sign this payment on Stellar Testnet.</span>
        </div>

        {sendError && (
          <Text as="p" variant="small" className="mt-2 text-app-red">
            {sendError}
          </Text>
        )}
        {verifyTransaction.isError && (
          <Text as="p" variant="small" className="mt-2 text-app-red">
            Payment submitted, but could not verify the transaction. Check the hash below.
          </Text>
        )}

        <div className="mt-4 flex items-center gap-2">
          <AppButton render={<Link href="/app/wallet" />} variant="outline" color="#111827" className="rounded-lg">
            Cancel
          </AppButton>
          <AppButton
            disabled={!destination.trim() || !amount.trim() || !networkInfo || sending || verifyTransaction.isPending}
            onClick={handleSignAndSend}
            className="rounded-lg bg-app-black hover:bg-app-black/90"
          >
            {sending || verifyTransaction.isPending ? "Sending..." : "Connect wallet & send"}
          </AppButton>
        </div>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="mb-2 font-semibold text-app-dark-purple">
          Already sent this payment elsewhere?
        </Text>
        <Text as="p" variant="caption" className="mb-3">
          Paste the transaction hash to verify and record it instead.
        </Text>
        <div className="flex items-center gap-2">
          <AppInput
            name="tx-hash"
            placeholder="Stellar transaction hash"
            value={txHash}
            onValueChange={setTxHash}
            className="flex-1"
          />
          <AppButton
            disabled={!txHash.trim() || verifyTransaction.isPending}
            onClick={handleVerifyManualHash}
            variant="outline"
            color="#111827"
            className="rounded-lg"
          >
            Verify
          </AppButton>
        </div>
      </div>
    </div>
  )
}

export { SendUsdcFlow }

