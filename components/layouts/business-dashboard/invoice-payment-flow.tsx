"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, CircleAlert } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { mockInvoices } from "@/components/layouts/business-dashboard/mock-data"

const currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
type PaymentStage = "form" | "pending" | "failed" | "received" | "history" | "reconciled" | "duplicate"
interface PaymentRecord {
  amount: number
  reference: string
  date: string
  balanceAfter: number
}

function InvoicePaymentFlow({ invoiceId }: { invoiceId: string }) {
  const invoice = mockInvoices.find((candidate) => candidate.id === invoiceId)
  const [stage, setStage] = React.useState<PaymentStage>("form")
  const [amount, setAmount] = React.useState("1500.00")
  const [confirmedAmount, setConfirmedAmount] = React.useState(invoice?.paid ?? 0)
  const [records, setRecords] = React.useState<PaymentRecord[]>(() => invoice && invoice.paid > 0
    ? [{ amount: invoice.paid, reference: `TX-INV-${invoice.number.slice(-4)}-00`, date: invoice.issueDate, balanceAfter: invoice.total - invoice.paid }]
    : [])
  const [failedAmount, setFailedAmount] = React.useState(0)
  const [attemptCount, setAttemptCount] = React.useState(0)

  if (!invoice) {
    return <section className="rounded-xl border border-app-grey bg-white p-5"><Text as="p" variant="small">Invoice not found.</Text></section>
  }

  const requestedAmount = Number(amount)
  const outstanding = Math.max(invoice.total - confirmedAmount, 0)
  const isExcess = !Number.isFinite(requestedAmount) || requestedAmount > outstanding
  const afterConfirmation = Math.max(outstanding - (Number.isFinite(requestedAmount) ? requestedAmount : 0), 0)
  const progress = invoice.total > 0 ? (confirmedAmount / invoice.total) * 100 : 0
  const paymentNumber = records.length + 1
  const estimatedPayments = Math.max(3, paymentNumber)
  const headerTitle = stage === "form"
    ? paymentNumber > 1 && requestedAmount >= outstanding
      ? "Pay the remaining balance"
      : paymentNumber > 1
        ? "Add another payment"
        : isExcess ? "Check the payment amount" : "Make a partial payment"
    : stage === "pending"
      ? "Confirming your payment"
      : stage === "failed"
        ? "Payment was not completed"
        : stage === "history"
          ? "Invoice payment history"
          : stage === "reconciled"
            ? "Invoice fully reconciled"
            : stage === "duplicate"
              ? "Duplicate payment ignored"
              : records.length >= 2 ? "Second payment received" : "First payment received"

  function beginAttempt() {
    setAttemptCount((count) => count + 1)
    setStage("pending")
  }

  function confirmAttempt() {
    const nextBalance = Math.max(outstanding - requestedAmount, 0)
    const newRecord: PaymentRecord = {
      amount: requestedAmount,
      reference: `TX-INV-${invoice.number.slice(-4)}-${String(paymentNumber).padStart(2, "0")}`,
      date: paymentNumber === 1 ? "05 Oct 2026 · 10:12 UTC" : "08 Oct 2026 · 14:20 UTC",
      balanceAfter: nextBalance,
    }
    setConfirmedAmount((current) => current + requestedAmount)
    setRecords((current) => [...current, newRecord])
    setStage(nextBalance === 0 ? "reconciled" : "received")
  }

  function failAttempt() {
    setFailedAmount(requestedAmount)
    setStage("failed")
  }

  function retryAttempt() {
    setAmount(failedAmount.toFixed(2))
    setStage("form")
  }

  function startNextPayment() {
    setAmount((records.length === 1 ? Math.min(1000, outstanding) : outstanding).toFixed(2))
    setStage("form")
  }

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 pb-10">
      <header>
        <Link href={`/app/business-dashboard/invoices/${invoice.id}`} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-app-grey-light hover:text-app-dark-purple">
          <ArrowLeft className="size-3.5" />{invoice.number}
        </Link>
        <Text as="h1" variant="h2" className="text-app-dark-purple">{headerTitle}</Text>
        <Text as="p" variant="small" className="mt-1">{invoice.client} · {invoice.service} · Due {invoice.dueDate}</Text>
        <StatusBadge label={`Payment ${paymentNumber} of ${estimatedPayments} · ${Math.max(attemptCount, 1)} payment attempt${Math.max(attemptCount, 1) === 1 ? "" : "s"}`} tone="purple" className="mt-3" />
      </header>

      {stage === "form" && (
        <PaymentForm
          invoice={invoice}
          amount={amount}
          setAmount={(value) => setAmount(value)}
          requestedAmount={requestedAmount}
          outstanding={outstanding}
          confirmedAmount={confirmedAmount}
          afterConfirmation={afterConfirmation}
          paymentNumber={paymentNumber}
          isExcess={isExcess}
          onConfirm={beginAttempt}
          onAmountCorrection={() => setAmount(Math.min(1500, outstanding).toFixed(2))}
          onHistory={() => setStage("history")}
        />
      )}

      {stage === "pending" && (
        <PendingPaymentView
          invoice={invoice}
          amount={requestedAmount}
          confirmedAmount={confirmedAmount}
          outstanding={outstanding}
          paymentNumber={paymentNumber}
          attempt={attemptCount}
          onConfirm={confirmAttempt}
          onFail={failAttempt}
        />
      )}

      {stage === "failed" && (
        <FailedPaymentView
          invoice={invoice}
          amount={failedAmount}
          confirmedAmount={confirmedAmount}
          outstanding={outstanding}
          onRetry={retryAttempt}
          onHistory={() => setStage("history")}
        />
      )}

      {stage === "received" && (
        <PaymentReceivedView
          invoice={invoice}
          records={records}
          confirmedAmount={confirmedAmount}
          outstanding={outstanding}
          progress={progress}
          paymentNumber={paymentNumber - 1}
          onAnother={startNextPayment}
          onHistory={() => setStage("history")}
          onDuplicate={() => setStage("duplicate")}
        />
      )}

      {stage === "reconciled" && (
        <FullyReconciledView
          invoice={invoice}
          records={records}
          confirmedAmount={confirmedAmount}
          onHistory={() => setStage("history")}
          onDuplicate={() => setStage("duplicate")}
        />
      )}

      {stage === "duplicate" && (
        <DuplicatePaymentIgnoredView
          invoice={invoice}
          records={records}
          confirmedAmount={confirmedAmount}
          onBack={() => setStage("reconciled")}
        />
      )}

      {stage === "history" && (
        <PaymentHistoryView
          invoice={invoice}
          records={records}
          confirmedAmount={confirmedAmount}
          outstanding={outstanding}
          onAnother={startNextPayment}
          onBack={() => setStage(records.length > 0 ? "received" : "form")}
        />
      )}
      <Text as="p" variant="caption">Mock payment flow · no API calls, wallet signing, or real funds movement.</Text>
    </div>
  )
}

function PaymentForm({
  invoice,
  amount,
  setAmount,
  requestedAmount,
  outstanding,
  confirmedAmount,
  afterConfirmation,
  paymentNumber,
  isExcess,
  onConfirm,
  onAmountCorrection,
  onHistory,
}: {
  invoice: (typeof mockInvoices)[number]
  amount: string
  setAmount: (value: string) => void
  requestedAmount: number
  outstanding: number
  confirmedAmount: number
  afterConfirmation: number
  paymentNumber: number
  isExcess: boolean
  onConfirm: () => void
  onAmountCorrection: () => void
  onHistory: () => void
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <section className="rounded-xl border border-app-grey bg-white p-5">
        <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Payment details</Text>
        <Text as="p" variant="caption" className="mt-1">Amount to pay (USDC)</Text>
        <div className="mt-2">
          <AppInput name="payment-amount" type="number" min="0.01" step="0.01" value={amount} onValueChange={(value) => setAmount(value)} />
        </div>
        {isExcess && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-app-red/25 bg-app-red/5 p-3">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-app-red" />
            <Text as="p" variant="small" className="text-app-red">Amount exceeds the {currency.format(outstanding)}. Enter more than 0.00 and no more than {currency.format(outstanding)} USDC.</Text>
          </div>
        )}
        <Text as="p" variant="caption" className="mt-1.5">Present session amount. You can pay part or all of the outstanding balance.</Text>
        <div className="mt-4 rounded-lg border border-app-grey p-3">
          <Text as="p" variant="caption">From</Text>
          <Text as="p" variant="small" className="mt-1 font-medium text-app-dark-purple">Atlas Labs · G...QJQ2</Text>
          <Text as="p" variant="caption" className="mt-1">Connected · Stellar Testnet</Text>
        </div>
        <dl className="mt-4 grid gap-2">
          <InfoRow label="Send to" value={invoice.wallet} />
          <InfoRow label="Scheduled simulation" value={paymentNumber === 1 ? "05 Oct 2026 · 10:10" : "08 Oct 2026 · 14:20"} />
        </dl>
        {isExcess ? (
          <div className="mt-4 grid gap-2">
            <AppButton onClick={onAmountCorrection} className="rounded-lg bg-app-black hover:bg-app-black/90">Correct to {currency.format(Math.min(1500, outstanding))} USDC</AppButton>
            <AppButton disabled variant="outline" color="#111827" className="rounded-lg">Payment unavailable</AppButton>
            <AppButton render={<Link href={`/app/business-dashboard/invoices/${invoice.id}`} />} variant="outline" color="#111827" className="rounded-lg">Cancel</AppButton>
          </div>
        ) : (
          <div className="mt-4 grid gap-2">
            <AppButton disabled={!Number.isFinite(requestedAmount) || requestedAmount <= 0 || requestedAmount > outstanding} onClick={onConfirm} className="rounded-lg bg-app-black hover:bg-app-black/90">Confirm simulated payment</AppButton>
            {paymentNumber > 1 && <AppButton onClick={onHistory} variant="outline" color="#111827" className="rounded-lg">Review previous payment</AppButton>}
            <AppButton render={<Link href={`/app/business-dashboard/invoices/${invoice.id}`} />} variant="outline" color="#111827" className="rounded-lg">Cancel</AppButton>
          </div>
        )}
      </section>

      <PaymentSummary invoiceTotal={invoice.total} confirmedAmount={confirmedAmount} outstanding={outstanding} paymentAmount={requestedAmount} afterConfirmation={afterConfirmation} />
    </div>
  )
}

function PendingPaymentView({
  invoice,
  amount,
  confirmedAmount,
  outstanding,
  paymentNumber,
  attempt,
  onConfirm,
  onFail,
}: {
  invoice: (typeof mockInvoices)[number]
  amount: number
  confirmedAmount: number
  outstanding: number
  paymentNumber: number
  attempt: number
  onConfirm: () => void
  onFail: () => void
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <section className="rounded-xl border border-app-grey bg-white p-5">
        <StatusBadge label="Pending confirmation" tone="orange" />
        <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{currency.format(amount)} USDC</Text>
        <Text as="p" variant="small" className="mt-1">Submitted to Stellar Testnet. Waiting for ledger confirmation.</Text>
        <dl className="mt-5 grid gap-3 border-t border-app-grey pt-4">
          <InfoRow label="Transaction" value={`CPAY...${String(16 + attempt).padStart(4, "0")}`} />
          <InfoRow label="Submitted" value={paymentNumber === 1 ? "05 Oct 2026 · 10:10" : "08 Oct 2026 · 14:20"} />
          <InfoRow label="From" value="Atlas Labs · G...QJQ2" />
          <InfoRow label="To" value="Northstar · GNSA...TBQ2" />
          <InfoRow label="Network fee" value="0.05 XLM" />
        </dl>
        <ol className="mt-5 grid gap-3 border-t border-app-grey pt-4">
          <ProgressLine number="01" title="Attempt reserved" detail="Only one submission is accepted for this attempt." />
          <ProgressLine number="02" title="Waiting for confirmation" detail="This payment is not included in the paid total yet." />
          <ProgressLine number="03" title="Automatic reconciliation" detail="A unique confirmed transaction updates the invoice." />
        </ol>
        <div className="mt-4 rounded-md bg-app-grey/30 px-3 py-2"><Text as="p" variant="caption" className="text-app-dark-purple">Payment submitted</Text></div>
        <Text as="p" variant="caption" className="mt-2">This simulation confirms automatically after 2 seconds in a live integration.</Text>
        <div className="mt-4 flex flex-wrap gap-2">
          <AppButton onClick={onConfirm} className="rounded-lg bg-app-black hover:bg-app-black/90">Simulate confirmation</AppButton>
          <AppButton onClick={onFail} variant="outline" color="#111827" className="rounded-lg">Simulate failed attempt</AppButton>
        </div>
      </section>
      <BalanceSummary invoiceTotal={invoice.total} confirmedAmount={confirmedAmount} pendingAmount={amount} outstanding={outstanding} />
    </div>
  )
}

function FailedPaymentView({
  invoice,
  amount,
  confirmedAmount,
  outstanding,
  onRetry,
  onHistory,
}: {
  invoice: (typeof mockInvoices)[number]
  amount: number
  confirmedAmount: number
  outstanding: number
  onRetry: () => void
  onHistory: () => void
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <section className="rounded-xl border border-app-grey bg-white p-5">
        <StatusBadge label="Failed" tone="red" />
        <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">Your invoice balance is unchanged</Text>
        <Text as="p" variant="small" className="mt-2">The wallet session expired before the transfer was submitted. Reconnect and retry the same amount.</Text>
        <dl className="mt-4 grid gap-3">
          <InfoRow label="Attempted amount" value={`${currency.format(amount)} USDC`} />
          <InfoRow label="Attempt time" value="05 Oct 2026 · 10:10" />
          <InfoRow label="Transaction hash" value="Not submitted" />
          <InfoRow label="Invoice applied" value="0.00 USDC" />
        </dl>
        <Notice>No payment was recorded or deducted from this invoice. The pending reservation has been released.</Notice>
        <div className="mt-4 grid gap-2">
          <AppButton onClick={onRetry} className="rounded-lg bg-app-black hover:bg-app-black/90">Reconnect and retry</AppButton>
          <AppButton render={<Link href={`/app/business-dashboard/invoices/${invoice.id}`} />} variant="outline" color="#111827" className="rounded-lg">Return to invoice</AppButton>
          <AppButton onClick={onHistory} variant="outline" color="#111827" className="rounded-lg">View payment history</AppButton>
        </div>
      </section>
      <PaymentSummary invoiceTotal={invoice.total} confirmedAmount={confirmedAmount} outstanding={outstanding} paymentAmount={amount} afterConfirmation={outstanding} />
    </div>
  )
}

function PaymentReceivedView({
  invoice,
  records,
  confirmedAmount,
  outstanding,
  progress,
  paymentNumber,
  onAnother,
  onHistory,
  onDuplicate,
}: {
  invoice: (typeof mockInvoices)[number]
  records: PaymentRecord[]
  confirmedAmount: number
  outstanding: number
  progress: number
  paymentNumber: number
  onAnother: () => void
  onHistory: () => void
  onDuplicate: () => void
}) {
  const record = records[records.length - 1]
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">{invoice.number}</Text><Text as="p" variant="caption" className="mt-1">{invoice.service} · issued {invoice.issueDate} · due {invoice.dueDate}</Text></div><StatusBadge label="Partially paid" tone="orange" /></div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <InfoRow label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
            <InfoRow label="Confirmed payments" value={`${currency.format(confirmedAmount)} USDC`} />
            <InfoRow label="Outstanding" value={`${currency.format(outstanding)} USDC`} />
          </dl>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-app-grey"><div className="h-full rounded-full bg-app-primary" style={{ width: `${Math.min(progress, 100)}%` }} /></div>
          <Text as="p" variant="caption" className="mt-2">{Math.round(progress)}% collected · {currency.format(confirmedAmount)} of {currency.format(invoice.total)} USDC</Text>
          <Text as="p" variant="caption" className="mt-2">{currency.format(record?.amount ?? 0)} USDC was confirmed on 05 Oct 2026 at 10:12 UTC. Your outstanding balance was updated automatically.</Text>
          <AppButton onClick={onHistory} variant="outline" color="#111827" className="mt-3 rounded-lg">View payment history</AppButton>
          <AppButton onClick={onDuplicate} variant="outline" color="#111827" className="mt-2 rounded-lg">Preview duplicate event</AppButton>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Payment history" description="Confirmed payments only · Testnet" />
          <PaymentHistoryTable records={records} />
        </section>
      </div>
      <KeepCollecting invoice={invoice} confirmedAmount={confirmedAmount} outstanding={outstanding} onAnother={onAnother} />
    </div>
  )
}

function FullyReconciledView({
  invoice,
  records,
  confirmedAmount,
  onHistory,
  onDuplicate,
}: {
  invoice: (typeof mockInvoices)[number]
  records: PaymentRecord[]
  confirmedAmount: number
  onHistory: () => void
  onDuplicate: () => void
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex items-center justify-between gap-3"><div><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">{invoice.number}</Text><Text as="p" variant="caption" className="mt-1">{invoice.service} · issued {invoice.issueDate} · due {invoice.dueDate}</Text></div><StatusBadge label="Paid" tone="green" /></div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <InfoRow label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
            <InfoRow label="Confirmed payments" value={`${currency.format(confirmedAmount)} USDC`} />
            <InfoRow label="Outstanding" value="0.00 USDC" />
          </dl>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-app-grey"><div className="h-full w-full rounded-full bg-app-green" /></div>
          <Text as="p" variant="caption" className="mt-2">100% collected · {currency.format(confirmedAmount)} of {currency.format(invoice.total)} USDC</Text>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Payment history" description="Confirmed payments · reconciled to this invoice" />
          <PaymentHistoryTable records={records} />
        </section>
      </div>
      <aside className="rounded-xl border border-app-grey bg-white p-5">
        <StatusBadge label="Automatically reconciled" tone="green" />
        <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Nothing left to collect</Text>
        <dl className="mt-4 grid gap-3">
          <InfoRow label="Unique payments" value={`${records.length} confirmed`} />
          <InfoRow label="Principal applied" value={`${currency.format(confirmedAmount)} USDC`} />
          <InfoRow label="Outstanding" value="0.00 USDC" />
          <InfoRow label="Network fees" value="0.15 XLM total" />
        </dl>
        <Text as="p" variant="caption" className="mt-4">Only confirmed transactions reduce the outstanding balance. Network fees are separate.</Text>
        <AppButton render={<Link href="/app/business-dashboard/invoices" />} className="mt-4 w-full rounded-lg bg-app-black hover:bg-app-black/90">All invoices</AppButton>
        <AppButton render={<Link href="/app/business-dashboard/transactions" />} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">Transactions</AppButton>
        <AppButton onClick={onHistory} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">View payment history</AppButton>
        <AppButton onClick={onDuplicate} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">Replay duplicate event</AppButton>
      </aside>
    </div>
  )
}

function DuplicatePaymentIgnoredView({
  invoice,
  records,
  confirmedAmount,
  onBack,
}: {
  invoice: (typeof mockInvoices)[number]
  records: PaymentRecord[]
  confirmedAmount: number
  onBack: () => void
}) {
  const latestRecord = records[records.length - 1]
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <section className="rounded-xl border border-app-grey bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">{invoice.number}</Text><Text as="p" variant="caption" className="mt-1">{invoice.service} · issued {invoice.issueDate} · due {invoice.dueDate}</Text></div><StatusBadge label="Paid" tone="green" /></div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <InfoRow label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
          <InfoRow label="Confirmed payments" value={`${currency.format(confirmedAmount)} USDC`} />
          <InfoRow label="Outstanding" value="0.00 USDC" />
        </dl>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-app-grey"><div className="h-full w-full rounded-full bg-app-green" /></div>
        <Text as="p" variant="caption" className="mt-2">100% collected · {currency.format(confirmedAmount)} of {currency.format(invoice.total)} USDC</Text>
        <div className="mt-5 rounded-lg border border-app-dark-orange/25 bg-app-light-orange p-4">
          <StatusBadge label="Duplicate ignored" tone="orange" />
          <Text as="h3" variant="small" className="mt-3 font-semibold text-app-dark-purple">Protected against double counting</Text>
          <dl className="mt-3 grid gap-2">
            <InfoRow label="Transaction" value={latestRecord?.reference ?? "No transaction"} />
            <InfoRow label="Unique payments" value={`${records.length} confirmed`} />
            <InfoRow label="Confirmed total" value={`${currency.format(confirmedAmount)} USDC`} />
          </dl>
          <Text as="p" variant="caption" className="mt-3">The same transaction hash, network, and asset were already applied. No new transfer was submitted.</Text>
        </div>
      </section>
      <aside className="rounded-xl border border-app-grey bg-white p-5">
        <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Duplicate reconciliation result</Text>
        <Text as="p" variant="small" className="mt-2">The repeated event was ignored because its transaction identity is already in the invoice ledger.</Text>
        <div className="mt-4 grid gap-2">
          <AppButton onClick={onBack} className="rounded-lg bg-app-black hover:bg-app-black/90">Back to paid invoice</AppButton>
          <AppButton render={<Link href="/app/business-dashboard/invoices" />} variant="outline" color="#111827" className="rounded-lg">All invoices</AppButton>
        </div>
      </aside>
    </div>
  )
}

function PaymentHistoryView({
  invoice,
  records,
  confirmedAmount,
  outstanding,
  onAnother,
  onBack,
}: {
  invoice: (typeof mockInvoices)[number]
  records: PaymentRecord[]
  confirmedAmount: number
  outstanding: number
  onAnother: () => void
  onBack: () => void
}) {
  const progress = invoice.total ? confirmedAmount / invoice.total * 100 : 0
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex items-center justify-between gap-3"><div><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">{invoice.number}</Text><Text as="p" variant="caption" className="mt-1">{invoice.service} · issued {invoice.issueDate} · due {invoice.dueDate}</Text></div><StatusBadge label="Partially paid" tone="orange" /></div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <InfoRow label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
            <InfoRow label="Confirmed payments" value={`${currency.format(confirmedAmount)} USDC`} />
            <InfoRow label="Outstanding" value={`${currency.format(outstanding)} USDC`} />
          </dl>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-app-grey"><div className="h-full rounded-full bg-app-primary" style={{ width: `${Math.min(progress, 100)}%` }} /></div>
          <Text as="p" variant="caption" className="mt-2">{Math.round(progress)}% collected · {currency.format(confirmedAmount)} of {currency.format(invoice.total)} USDC</Text>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Payment history" description="Confirmed / transaction · amount · balance after" />
          <PaymentHistoryTable records={records} />
        </section>
      </div>
      <KeepCollecting invoice={invoice} confirmedAmount={confirmedAmount} outstanding={outstanding} onAnother={onAnother} onBack={onBack} />
    </div>
  )
}

function PaymentHistoryTable({ records }: { records: PaymentRecord[] }) {
  return <div className="mt-3 flex flex-col gap-2">{records.map((record) => <div key={record.reference} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-app-grey px-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]"><div><Text as="p" variant="caption">{record.date}</Text><Text as="p" variant="caption" className="mt-1 font-mono text-app-dark-purple">{record.reference}</Text></div><Text as="p" variant="small" className="text-right text-app-dark-purple">{currency.format(record.amount)} USDC</Text><Text as="p" variant="caption" className="hidden sm:block">Balance {currency.format(record.balanceAfter)} USDC</Text><StatusBadge label="Confirmed" tone="green" /></div>)}</div>
}

function KeepCollecting({
  invoice,
  confirmedAmount,
  outstanding,
  onAnother,
  onBack,
}: {
  invoice: (typeof mockInvoices)[number]
  confirmedAmount: number
  outstanding: number
  onAnother: () => void
  onBack?: () => void
}) {
  return (
    <aside className="rounded-xl border border-app-grey bg-white p-5">
      <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Keep collecting with confidence</Text>
      <dl className="mt-4 grid gap-3">
        <InfoRow label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
        <InfoRow label="Confirmed" value={`${currency.format(confirmedAmount)} USDC`} />
        <InfoRow label="Still due" value={`${currency.format(outstanding)} USDC`} strong />
      </dl>
      <Text as="p" variant="caption" className="mt-4">Partial payments are matched to this invoice automatically after confirmation.</Text>
      {outstanding > 0 && <AppButton onClick={onAnother} className="mt-4 w-full rounded-lg bg-app-black hover:bg-app-black/90">{confirmedAmount > 0 ? "Pay remaining balance" : "Make another payment"}</AppButton>}
      <AppButton render={<Link href="/app/business-dashboard/invoices" />} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">All invoices</AppButton>
      {onBack && <AppButton onClick={onBack} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">Back to payment</AppButton>}
      <div className="mt-4 border-t border-app-grey pt-3"><Text as="p" variant="caption" className="font-medium text-app-dark-purple">Reconciliation rules</Text><Text as="p" variant="caption" className="mt-1">Match: transaction hash · network · asset. Pending, failed, and duplicate events never reduce the outstanding balance.</Text></div>
    </aside>
  )
}

function PaymentSummary({
  invoiceTotal,
  confirmedAmount,
  outstanding,
  paymentAmount,
  afterConfirmation,
}: {
  invoiceTotal: number
  confirmedAmount: number
  outstanding: number
  paymentAmount: number
  afterConfirmation: number
}) {
  return (
    <aside className="rounded-xl border border-app-grey bg-white p-5">
      <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Payment summary</Text>
      <dl className="mt-4 grid gap-3">
        <InfoRow label="Invoice total" value={`${currency.format(invoiceTotal)} USDC`} />
        <InfoRow label="Already confirmed" value={`${currency.format(confirmedAmount)} USDC`} />
        <InfoRow label="Outstanding now" value={`${currency.format(outstanding)} USDC`} strong />
        <InfoRow label="This payment" value={`${currency.format(paymentAmount)} USDC`} />
        <InfoRow label="Network fee" value="0.05 XLM" />
        <InfoRow label="After confirmation" value={`${currency.format(afterConfirmation)} USDC`} />
      </dl>
      <Text as="p" variant="caption" className="mt-4">The outstanding balance stays unchanged while this payment is pending. A reserved attempt blocks duplicate submissions.</Text>
    </aside>
  )
}

function BalanceSummary({ invoiceTotal, confirmedAmount, pendingAmount, outstanding }: { invoiceTotal: number; confirmedAmount: number; pendingAmount: number; outstanding: number }) {
  return <aside className="rounded-xl border border-app-grey bg-white p-5"><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Balance stays unchanged</Text><dl className="mt-4 grid gap-3"><InfoRow label="Invoice total" value={`${currency.format(invoiceTotal)} USDC`} /><InfoRow label="Confirmed so far" value={`${currency.format(confirmedAmount)} USDC`} /><InfoRow label="Pending separately" value={`${currency.format(pendingAmount)} USDC`} /><InfoRow label="Outstanding now" value={`${currency.format(outstanding)} USDC`} strong /></dl><Text as="p" variant="caption" className="mt-4">Do not submit again while pending. The pending reservation is separate and does not change the invoice principal.</Text></aside>
}

function ProgressLine({ number, title, detail }: { number: string; title: string; detail: string }) {
  return <li className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-app-light-primary text-[11px] font-semibold text-app-primary">{number}</span><div><Text as="p" variant="small" className="font-medium text-app-dark-purple">{title}</Text><Text as="p" variant="caption" className="mt-0.5">{detail}</Text></div></li>
}

function InfoRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className="flex items-start justify-between gap-4 text-sm"><dt className="text-app-grey-light">{label}</dt><dd className={strong ? "text-right font-semibold text-app-dark-purple" : "text-right text-app-dark-purple"}>{value}</dd></div>
}

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return <div><Text as="h2" variant="small" className="font-semibold text-app-dark-purple">{title}</Text>{description && <Text as="p" variant="caption" className="mt-1">{description}</Text>}</div>
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex items-start gap-2 rounded-lg border border-app-red/25 bg-app-red/5 p-3"><CircleAlert className="mt-0.5 size-4 shrink-0 text-app-red" /><Text as="p" variant="small" className="text-app-red">{children}</Text></div>
}

export { InvoicePaymentFlow }
