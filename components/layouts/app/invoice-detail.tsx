"use client"

import * as React from "react"
import { CheckCircle2, Info, TriangleAlert } from "lucide-react"
import { cn } from "cn"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppModal } from "@/components/reuseables/app-modal"
import { Text } from "@/components/reuseables/text"
import { InvoiceDocument } from "@/components/layouts/app/invoice-document"
import {
  useDeleteInvoice,
  useInvoice,
  useInvoicePayments,
  useReconcileInvoice,
} from "@/lib/api/hooks"

interface InvoiceDetailProps {
  id: string
}

function InvoiceDetail({ id }: InvoiceDetailProps) {
  const { data: invoice, isLoading, isError } = useInvoice(id)
  const { data: paymentData } = useInvoicePayments(id)
  const reconcileInvoice = useReconcileInvoice(id)
  const deleteInvoice = useDeleteInvoice()
  const [txHash, setTxHash] = React.useState("")
  const [paymentAmount, setPaymentAmount] = React.useState("")
  const [payerWallet, setPayerWallet] = React.useState("")

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading invoice...
      </Text>
    )
  }

  if (isError || !invoice) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load this invoice.
      </Text>
    )
  }

  function handleReconcilePayment() {
    if (!txHash.trim() || !paymentAmount.trim() || !payerWallet.trim()) return
    reconcileInvoice.mutate({
      invoice: Number(id),
      tx_hash: txHash,
      amount: paymentAmount,
      payer_wallet: payerWallet,
      recipient_wallet: invoice.recipient_wallet,
    })
  }

  const isPaid = invoice.status === "PAID"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Invoice {invoice.invoice_number}
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            {invoice.status} &middot; {invoice.recipient_name} &middot; Due {invoice.due_date ?? "Not set"}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          {!isPaid && (
            <AppModal
              trigger={
                <AppButton className="rounded-lg bg-app-black hover:bg-app-black/90">Mark as paid</AppButton>
              }
              title="Mark invoice as paid"
              description="Record the Stellar transaction hash that settled this invoice."
              footer={
                <AppButton
                  disabled={!txHash.trim() || !paymentAmount.trim() || !payerWallet.trim() || reconcileInvoice.isPending}
                  onClick={handleReconcilePayment}
                  className="bg-app-black hover:bg-app-black/90"
                >
                  {reconcileInvoice.isPending ? "Reconciling..." : "Confirm payment"}
                </AppButton>
              }
            >
              <div className="flex flex-col gap-3">
                <AppInput
                  label="Transaction hash"
                  name="transaction-hash"
                  value={txHash}
                  onValueChange={setTxHash}
                  placeholder="Stellar transaction hash"
                />
                <AppInput
                  label="Payment amount (USDC)"
                  name="payment-amount"
                  value={paymentAmount}
                  onValueChange={setPaymentAmount}
                  placeholder="1500.00"
                />
                <AppInput
                  label="Payer wallet"
                  name="payer-wallet"
                  value={payerWallet}
                  onValueChange={setPayerWallet}
                  placeholder="G..."
                />
              </div>
            </AppModal>
          )}
          <AppModal
            trigger={
              <AppButton variant="outline" color="#B91C1C" className="rounded-lg">
                Delete
              </AppButton>
            }
            title="Delete invoice"
            description="This cannot be undone."
            footer={
              <AppButton
                disabled={deleteInvoice.isPending}
                onClick={() => deleteInvoice.mutate(id)}
                className="bg-app-red hover:bg-app-red/90"
              >
                {deleteInvoice.isPending ? "Deleting..." : "Delete invoice"}
              </AppButton>
            }
          />
        </div>
      </div>

      {isPaid && (
        <InfoBanner tone="success">
          Paid on Stellar Testnet. Transaction hash: {invoice.transaction_hash ?? "n/a"}
          {invoice.paid_at ? ` \u00b7 ${invoice.paid_at}` : ""}
        </InfoBanner>
      )}
      {invoice.status === "OVERDUE" && (
        <InfoBanner tone="warning">This invoice is overdue and payment has not been recorded.</InfoBanner>
      )}

      <div className="grid grid-cols-1 gap-4">
        <InvoiceDocument invoice={invoice} />

        <div className="rounded-2xl border border-app-grey bg-white p-5">
          <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
            Record
          </Text>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Created</dt>
              <dd className="text-app-dark-purple">{invoice.created_at}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Updated</dt>
              <dd className="text-app-dark-purple">{invoice.updated_at}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Paid amount</dt>
              <dd className="text-app-dark-purple">{invoice.paid_amount} USDC</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Remaining balance</dt>
              <dd className="text-app-dark-purple">{invoice.remaining_balance} USDC</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Recorded payments</dt>
              <dd className="text-app-dark-purple">{paymentData?.payments.length ?? invoice.payments?.length ?? 0}</dd>
            </div>
            {invoice.transaction_hash && (
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Transaction hash</dt>
                <dd className="font-mono text-app-dark-purple">{invoice.transaction_hash}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  )
}

function InfoBanner({ tone, children }: { tone: "neutral" | "warning" | "success"; children: React.ReactNode }) {
  const styles: Record<typeof tone, string> = {
    neutral: "border-app-grey bg-app-grey/10 text-app-grey-light",
    warning: "border-app-dark-orange bg-app-light-orange text-app-dark-orange",
    success: "border-app-green bg-app-light-green text-app-green",
  }
  const Icon = tone === "warning" ? TriangleAlert : tone === "success" ? CheckCircle2 : Info

  return (
    <div className={cn("flex items-start gap-2 rounded-lg border p-3 text-sm", styles[tone])}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}

export { InvoiceDetail }

