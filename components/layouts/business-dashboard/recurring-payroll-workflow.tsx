"use client"

import * as React from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, CircleAlert, Clock3, ShieldCheck } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { initialPayrollRecipients, mockBusinessDashboard, mockFundingReview, type MockPayrollRecipient } from "@/components/layouts/business-dashboard/mock-data"

const frequencyOptions = [
  { label: "Weekly", value: "Weekly" },
  { label: "Every two weeks", value: "Every two weeks" },
  { label: "Monthly", value: "Monthly" },
]

const paymentDayOptions = [
  { label: "1st of every month", value: "1st of every month" },
  { label: "5th of every month", value: "5th of every month" },
  { label: "15th of every month", value: "15th of every month" },
  { label: "Last day of every month", value: "Last day of every month" },
]

type WorkflowStage =
  | "setup"
  | "review"
  | "schedule"
  | "generating"
  | "recipient-fix"
  | "approval"
  | "business-approval"
  | "approval-rejected"
  | "authorize"
  | "wallet-rejected"
  | "expired"
  | "executing"
  | "not-submitted"
  | "partial-attention"
  | "retry-review"
  | "duplicate-blocked"
  | "retry-authorize"
  | "retrying"
  | "paid"

interface RecurringPayrollWorkflowProps {
  initialView?: "setup" | "empty"
}

function RecurringPayrollWorkflow({ initialView = "setup" }: RecurringPayrollWorkflowProps) {
  const router = useRouter()
  const [stage, setStage] = React.useState<WorkflowStage>(initialView === "empty" ? "schedule" : "setup")
  const [hasSchedule, setHasSchedule] = React.useState(false)
  const [payrollName, setPayrollName] = React.useState("October studio payroll")
  const [frequency, setFrequency] = React.useState("Monthly")
  const [paymentDay, setPaymentDay] = React.useState("5th of every month")
  const [startDate, setStartDate] = React.useState("2026-12-05")
  const [timezone, setTimezone] = React.useState("09:00 UTC")
  const [endDate, setEndDate] = React.useState("")
  const [batchStatus, setBatchStatus] = React.useState("Awaiting batch generation")
  const [recipients, setRecipients] = React.useState<MockPayrollRecipient[]>(initialPayrollRecipients)
  const [replacementWallet, setReplacementWallet] = React.useState("")
  const [validationMessage, setValidationMessage] = React.useState("")

  const totalAmount = recipients.reduce((total, recipient) => total + recipient.amount, 0)
  const validRecipients = recipients.filter((recipient) => recipient.valid).length
  const allRecipientsValid = recipients.length > 0 && validRecipients === recipients.length
  const formattedAmount = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2 }).format(totalAmount)

  function beginReview() {
    setValidationMessage("")
    setStage("review")
  }

  function createSchedule() {
    if (!payrollName.trim() || !startDate || !paymentDay) {
      setValidationMessage("Complete the required payroll name, payment day and start date before creating a schedule.")
      setStage("review")
      return
    }
    if (!allRecipientsValid) {
      setValidationMessage("Every recipient needs a valid Stellar wallet before the schedule can be created.")
      setStage("recipient-fix")
      return
    }
    setHasSchedule(true)
    setBatchStatus("Awaiting batch generation")
    setStage("schedule")
  }

  function generateBatch() {
    setBatchStatus("Preparing draft batch")
    setStage("generating")
  }

  function continueAfterGeneration() {
    setBatchStatus("Draft generated · Awaiting business approval")
    setStage(allRecipientsValid ? "approval" : "recipient-fix")
  }

  function editRecipient(recipientId: string) {
    setRecipients((current) => current.map((recipient) => (recipient.id === recipientId ? { ...recipient, valid: false } : recipient)))
    setReplacementWallet("")
    setStage("recipient-fix")
  }

  function saveRecipientWallet(recipientId: string) {
    const wallet = replacementWallet.trim()
    if (wallet.length < 8) {
      setValidationMessage("Enter a valid Stellar public address to revalidate this recipient.")
      return
    }
    setRecipients((current) => current.map((recipient) => (
      recipient.id === recipientId ? { ...recipient, wallet, valid: true } : recipient
    )))
    setHasSchedule(true)
    setValidationMessage("")
    setStage("approval")
  }

  function approveBatch() {
    setBatchStatus("Business approved · Awaiting wallet authorization")
    setStage("authorize")
  }

  function rejectBusinessApproval() {
    setBatchStatus("Returned for recipient review")
    setStage("approval-rejected")
  }

  function rejectWalletRequest() {
    setBatchStatus("Wallet request rejected · No funds moved")
    setStage("wallet-rejected")
  }

  function expireWalletRequest() {
    setBatchStatus("Authorization expired · No funds moved")
    setStage("expired")
  }

  function startExecution() {
    setBatchStatus("Execution pending confirmation")
    setStage("executing")
  }

  function simulateSubmissionFailure() {
    setBatchStatus("Confirmed not submitted · No debit")
    setStage("not-submitted")
  }

  function simulatePartialFailure() {
    setBatchStatus("One payment needs attention")
    setStage("partial-attention")
  }

  function finishPartialRetry() {
    setBatchStatus("All payments confirmed")
    setStage("paid")
  }

  function beginPartialRetry() {
    setBatchStatus("Marcus retry pending · Elena locked")
    setStage("retrying")
  }

  function retryOnlyFailedRecipient() {
    setStage("retry-review")
  }

  function blockDuplicatePayroll() {
    setBatchStatus("Duplicate execution blocked · no new transfer")
    setStage("duplicate-blocked")
  }

  if (stage === "schedule" && !hasSchedule && initialView === "empty") {
    return <EmptySchedule onCreate={() => router.push("/app/business-dashboard/recurring/new")} />
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/app/business-dashboard" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-app-grey-light hover:text-app-dark-purple">
            <ArrowLeft className="size-3.5" />
            Business dashboard
          </Link>
          <Text as="h1" variant="h2" className="text-app-dark-purple">
            {stage === "setup" ? "Create recurring payroll" : stage === "review" ? "Review payroll setup" : stage === "schedule" ? "Payroll schedule" : stage === "generating" ? "Generating payroll batch" : stage === "recipient-fix" ? "Fix recipient details" : stage === "retry-authorize" ? "Authorize retry only" : stage === "retrying" ? "Retrying Marcus's payment" : payrollName}
          </Text>
          <Text as="p" variant="small" className="mt-1">
            {stage === "setup" && "Set a schedule once. Review and authorize every run."}
            {stage === "review" && "Resolve the highlighted fields before creating this schedule."}
            {stage === "schedule" && (hasSchedule ? "Recurring payroll with a human approval before each payment." : "Create your first recurring payroll for your team.")}
            {stage === "generating" && "Preparing a draft batch. No payments are being sent."}
            {stage === "recipient-fix" && "A recipient needs attention before this batch can be approved."}
            {stage === "approval" && "Review the generated batch before requesting business approval."}
            {stage === "retry-authorize" && "Fresh approval received for one recipient."}
            {stage === "retrying" && "Only 4,250.00 USDC is in flight. Elena stays confirmed."}
          </Text>
        </div>
        <StatusBadge label="Mock dashboard · no API calls" tone="grey" />
      </div>

      {stage === "setup" && (
        <SetupView
          payrollName={payrollName}
          setPayrollName={setPayrollName}
          frequency={frequency}
          setFrequency={setFrequency}
          paymentDay={paymentDay}
          setPaymentDay={setPaymentDay}
          startDate={startDate}
          setStartDate={setStartDate}
          timezone={timezone}
          setTimezone={setTimezone}
          endDate={endDate}
          setEndDate={setEndDate}
          recipients={recipients}
          amount={formattedAmount}
          onReview={beginReview}
          onCreate={createSchedule}
        />
      )}

      {stage === "review" && (
        <ReviewView
          payrollName={payrollName}
          frequency={frequency}
          paymentDay={paymentDay}
          startDate={startDate}
          timezone={timezone}
          endDate={endDate}
          recipients={recipients}
          amount={formattedAmount}
          validationMessage={validationMessage}
          onBack={() => setStage("setup")}
          onEditRecipient={editRecipient}
          onCreate={createSchedule}
        />
      )}

      {stage === "schedule" && hasSchedule && (
        <ScheduleView
          payrollName={payrollName}
          frequency={frequency}
          paymentDay={paymentDay}
          startDate={startDate}
          timezone={timezone}
          amount={formattedAmount}
          recipientCount={recipients.length}
          batchStatus={batchStatus}
          onGenerate={generateBatch}
          onEdit={() => setStage("setup")}
        />
      )}

      {stage === "generating" && (
        <GeneratingView
          payrollName={payrollName}
          startDate={startDate}
          amount={formattedAmount}
          recipientCount={recipients.length}
          onContinue={continueAfterGeneration}
        />
      )}

      {stage === "recipient-fix" && (
        <RecipientFixView
          recipients={recipients}
          replacementWallet={replacementWallet}
          setReplacementWallet={setReplacementWallet}
          validationMessage={validationMessage}
          amount={formattedAmount}
          startDate={startDate}
          payrollName={payrollName}
          onSave={saveRecipientWallet}
          onCancel={() => setStage("review")}
        />
      )}

      {stage === "approval" && (
        <ApprovalView
          payrollName={payrollName}
          startDate={startDate}
          frequency={frequency}
          paymentDay={paymentDay}
          timezone={timezone}
          recipients={recipients}
          amount={formattedAmount}
          onEditRecipient={editRecipient}
          onReviewApproval={() => setStage("business-approval")}
          onBack={() => setStage("schedule")}
        />
      )}

      {stage === "business-approval" && (
        <BusinessApprovalView
          payrollName={payrollName}
          startDate={startDate}
          recipients={recipients}
          amount={formattedAmount}
          onApprove={approveBatch}
          onReject={rejectBusinessApproval}
          onEditRecipient={editRecipient}
        />
      )}

      {stage === "approval-rejected" && (
        <ApprovalRejectedView
          onReviewRecipient={() => editRecipient("marcus")}
          onBack={() => setStage("schedule")}
        />
      )}

      {stage === "authorize" && (
        <AuthorizePayrollView
          payrollName={payrollName}
          recipients={recipients}
          amount={formattedAmount}
          onAuthorize={startExecution}
          onReject={rejectWalletRequest}
          onExpire={expireWalletRequest}
          onCancel={() => setStage("schedule")}
        />
      )}

      {stage === "wallet-rejected" && (
        <WalletRequestRejectedView
          amount={formattedAmount}
          onReturnToApproval={() => setStage("business-approval")}
          onBack={() => setStage("schedule")}
        />
      )}

      {stage === "expired" && (
        <AuthorizationExpiredView
          amount={formattedAmount}
          onRequestNew={() => setStage("authorize")}
          onBack={() => setStage("schedule")}
        />
      )}

      {stage === "executing" && (
        <ExecutingPayrollView
          amount={formattedAmount}
          onFailSubmission={simulateSubmissionFailure}
          onPartialFailure={simulatePartialFailure}
          onPaid={() => setStage("paid")}
        />
      )}

      {stage === "not-submitted" && (
        <PayrollNotSubmittedView
          amount={formattedAmount}
          onRetry={() => setStage("business-approval")}
          onBack={() => setStage("schedule")}
        />
      )}

      {stage === "partial-attention" && (
        <PartialPaymentView
          onRetry={retryOnlyFailedRecipient}
          onSchedule={() => setStage("schedule")}
        />
      )}

      {stage === "retry-review" && (
        <RetryReviewView
          onApprove={() => setStage("retry-authorize")}
          onCancel={() => setStage("partial-attention")}
        />
      )}

      {stage === "retry-authorize" && (
        <RetryAuthorizationView
          onAuthorize={beginPartialRetry}
          onBack={() => setStage("partial-attention")}
        />
      )}

      {stage === "retrying" && (
        <RetryingPaymentView
          onConfirm={finishPartialRetry}
          onSchedule={() => setStage("schedule")}
        />
      )}

      {stage === "duplicate-blocked" && (
        <DuplicatePayrollBlockedView
          onViewOriginal={() => setStage("paid")}
          onTransactions={() => router.push("/app/business-dashboard/transactions")}
        />
      )}

      {stage === "paid" && (
        <PayrollPaidView
          onSchedule={() => setStage("schedule")}
          onTransactions={() => router.push("/app/business-dashboard/transactions")}
          onDuplicate={blockDuplicatePayroll}
        />
      )}
    </div>
  )
}

function SetupView({
  payrollName,
  setPayrollName,
  frequency,
  setFrequency,
  paymentDay,
  setPaymentDay,
  startDate,
  setStartDate,
  timezone,
  setTimezone,
  endDate,
  setEndDate,
  recipients,
  amount,
  onReview,
  onCreate,
}: {
  payrollName: string
  setPayrollName: (value: string) => void
  frequency: string
  setFrequency: (value: string) => void
  paymentDay: string
  setPaymentDay: (value: string) => void
  startDate: string
  setStartDate: (value: string) => void
  timezone: string
  setTimezone: (value: string) => void
  endDate: string
  setEndDate: (value: string) => void
  recipients: MockPayrollRecipient[]
  amount: string
  onReview: () => void
  onCreate: () => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Schedule details" description="Choose when your team should be paid." />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AppInput label="Payroll name" name="payroll-name" value={payrollName} onValueChange={setPayrollName} />
            </div>
            <AppSelect label="Frequency" options={frequencyOptions} value={frequency} onValueChange={setFrequency} />
            <AppSelect label="Payment day" options={paymentDayOptions} value={paymentDay} onValueChange={setPaymentDay} />
            <AppInput label="Start date" name="start-date" type="date" value={startDate} onValueChange={setStartDate} />
            <AppInput label="Time / timezone" name="timezone" value={timezone} onValueChange={setTimezone} />
            <div className="sm:col-span-2">
              <AppInput label="End date (optional)" name="end-date" type="date" value={endDate} onValueChange={setEndDate} />
            </div>
          </div>
        </section>

        <FundingCard />
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle title="Recipients" description="Wallets and amounts included in each scheduled payroll." />
          <Text as="p" variant="caption">{recipients.length} recipients</Text>
        </div>
        <RecipientTable recipients={recipients} amount={amount} />
      </section>

      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onCreate} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Create payroll schedule
        </AppButton>
        <AppButton onClick={onReview} variant="outline" color="#111827" className="rounded-lg">
          Review setup
        </AppButton>
        <AppButton render={<Link href="/app/business-dashboard/recurring" />} variant="outline" color="#111827" className="rounded-lg">
          Cancel
        </AppButton>
      </div>
    </>
  )
}

function ReviewView({
  payrollName,
  frequency,
  paymentDay,
  startDate,
  timezone,
  endDate,
  recipients,
  amount,
  validationMessage,
  onBack,
  onEditRecipient,
  onCreate,
}: {
  payrollName: string
  frequency: string
  paymentDay: string
  startDate: string
  timezone: string
  endDate: string
  recipients: MockPayrollRecipient[]
  amount: string
  validationMessage: string
  onBack: () => void
  onEditRecipient: (id: string) => void
  onCreate: () => void
}) {
  const missingName = !payrollName.trim()
  const missingDate = !startDate
  const invalidRecipients = recipients.some((recipient) => !recipient.valid)
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Schedule details" description="Check these details before creating the schedule." />
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <ReviewField label="Payroll name" value={payrollName || "Enter payroll name"} error={missingName} />
            <ReviewField label="Frequency" value={frequency} />
            <ReviewField label="Payment day" value={paymentDay} />
            <ReviewField label="Start date" value={startDate || "Choose a future date"} error={missingDate} />
            <ReviewField label="Time / timezone" value={timezone} />
            <ReviewField label="End date" value={endDate || "No end date"} />
          </dl>
        </section>
        <FundingCard />
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title="Recipients" description="Validate each wallet before a schedule can be created." />
        <RecipientTable recipients={recipients} amount={amount} onEditRecipient={onEditRecipient} />
        {invalidRecipients && (
          <Notice className="mt-4">
            A duplicate or invalid wallet is blocked and excluded from the total until corrected.
          </Notice>
        )}
      </section>

      {validationMessage && <Notice>{validationMessage}</Notice>}

      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onCreate} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Create payroll schedule
        </AppButton>
        <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">
          Correct setup
        </AppButton>
      </div>
    </>
  )
}

function ScheduleView({
  payrollName,
  frequency,
  paymentDay,
  startDate,
  timezone,
  amount,
  recipientCount,
  batchStatus,
  onGenerate,
  onEdit,
}: {
  payrollName: string
  frequency: string
  paymentDay: string
  startDate: string
  timezone: string
  amount: string
  recipientCount: number
  batchStatus: string
  onGenerate: () => void
  onEdit: () => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.8fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <StatusBadge label="Active schedule" tone="green" />
              <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">{payrollName}</Text>
              <Text as="p" variant="body" className="mt-1 font-semibold">{amount} USDC</Text>
              <Text as="p" variant="caption" className="mt-1">{recipientCount} recipients · {frequency.toLowerCase()}</Text>
            </div>
            <Clock3 className="size-8 text-app-primary" />
          </div>
          <dl className="mt-5 grid gap-3 border-t border-app-grey pt-4 sm:grid-cols-2">
            <ReviewField label="Payment day" value={paymentDay} />
            <ReviewField label="Start date" value={formatDate(startDate)} />
            <ReviewField label="Next payment time" value={timezone} />
            <ReviewField label="Business approval" value="Manual before each batch" />
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onGenerate} className="rounded-lg bg-app-black hover:bg-app-black/90">
              Generate upcoming batch
            </AppButton>
            <AppButton onClick={onEdit} variant="outline" color="#111827" className="rounded-lg">
              Edit schedule
            </AppButton>
          </div>
        </section>

        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Next payment</Text>
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{formatDate(startDate)}</Text>
          <Text as="p" variant="small" className="mt-1">{timezone}</Text>
          <StatusBadge label={batchStatus} tone="purple" className="mt-4" />
          <Text as="p" variant="caption" className="mt-3">
            A draft batch is prepared before the payment date. Review recipients and amounts, then approve and sign from your wallet.
          </Text>
        </section>
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title="Run history" description="A new entry appears when a batch is generated." />
        <div className="mt-4 flex items-center justify-between rounded-lg bg-app-grey/15 px-4 py-3">
          <Text as="p" variant="small">No batch generated yet</Text>
          <Text as="p" variant="caption">{new Date().getFullYear()}</Text>
        </div>
      </section>
    </>
  )
}

function GeneratingView({
  payrollName,
  startDate,
  amount,
  recipientCount,
  onContinue,
}: {
  payrollName: string
  startDate: string
  amount: string
  recipientCount: number
  onContinue: () => void
}) {
  const checks = ["Schedule and period locked", "Validating recipient wallets", "Creating draft batch for business review", "Duplicate recipient and wallet checks passed"]
  return (
    <section className="max-w-3xl rounded-xl border border-app-grey bg-white p-6">
      <StatusBadge label="Generating" tone="purple" />
      <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">Preparing your payroll</Text>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <ReviewField label="Schedule" value={payrollName} />
        <ReviewField label="Payment date" value={`${formatDate(startDate)} · 09:00 UTC`} />
        <ReviewField label="Upcoming batch" value="PAY-2026-1005" />
        <ReviewField label="Recipients" value={`${recipientCount} · ${amount} USDC`} />
      </dl>
      <ol className="mt-5 space-y-3 border-t border-app-grey pt-4">
        {checks.map((check) => (
          <li key={check} className="flex items-center gap-2 text-sm text-app-dark-purple">
            <Check className="size-4 text-app-green" />
            {check}
          </li>
        ))}
      </ol>
      <AppButton onClick={onContinue} className="mt-5 rounded-lg bg-app-black hover:bg-app-black/90">
        Review generated batch
      </AppButton>
    </section>
  )
}

function RecipientFixView({
  recipients,
  replacementWallet,
  setReplacementWallet,
  validationMessage,
  amount,
  startDate,
  payrollName,
  onSave,
  onCancel,
}: {
  recipients: MockPayrollRecipient[]
  replacementWallet: string
  setReplacementWallet: (value: string) => void
  validationMessage: string
  amount: string
  startDate: string
  payrollName: string
  onSave: (id: string) => void
  onCancel: () => void
}) {
  const invalidRecipient = recipients.find((recipient) => !recipient.valid)
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.7fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Validation blocked" tone="orange" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{amount} USDC</Text>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <ReviewField label="Schedule" value={payrollName} />
            <ReviewField label="Payment date" value={formatDate(startDate)} />
            <ReviewField label="Recipients" value={`${recipients.length} · Duplicate check pending`} />
          </dl>
        </section>
        <FundingCard />
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title={`Recipients · ${recipients.length}`} description="Correct the wallet address, then revalidate this schedule." />
        <RecipientTable recipients={recipients} amount={amount} />
        {invalidRecipient && (
          <div className="mt-4 rounded-lg border border-app-red/30 bg-app-red/5 p-4">
            <Text as="p" variant="small" className="font-semibold text-app-red">Invalid recipient wallet</Text>
            <Text as="p" variant="caption" className="mt-1 text-app-red">{invalidRecipient.name} · {invalidRecipient.wallet} · excluded from the payable total</Text>
            <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <AppInput
                label="Corrected Stellar address"
                name="corrected-wallet"
                placeholder="G..."
                value={replacementWallet}
                onValueChange={setReplacementWallet}
              />
              <AppButton onClick={() => onSave(invalidRecipient.id)} className="rounded-lg bg-app-black hover:bg-app-black/90">
                Save and revalidate
              </AppButton>
            </div>
            {validationMessage && <Text as="p" variant="caption" className="mt-2 text-app-red">{validationMessage}</Text>}
          </div>
        )}
      </section>
      <AppButton onClick={onCancel} variant="outline" color="#111827" className="w-fit rounded-lg">Back</AppButton>
    </>
  )
}

function ApprovalView({
  payrollName,
  startDate,
  frequency,
  paymentDay,
  timezone,
  recipients,
  amount,
  onEditRecipient,
  onReviewApproval,
  onBack,
}: {
  payrollName: string
  startDate: string
  frequency: string
  paymentDay: string
  timezone: string
  recipients: MockPayrollRecipient[]
  amount: string
  onEditRecipient: (id: string) => void
  onReviewApproval: () => void
  onBack: () => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.7fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Ready for business approval" tone="purple" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{amount} USDC</Text>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <ReviewField label="Schedule" value={payrollName} />
            <ReviewField label="Period / payment" value={`${frequency} · ${paymentDay}`} />
            <ReviewField label="Date" value={`${formatDate(startDate)} · ${timezone}`} />
            <ReviewField label="Recipients" value={`${recipients.length} · Duplicate check passed`} />
          </dl>
        </section>
        <FundingCard />
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle title={`Recipients · ${recipients.length}`} description="Both wallets are valid. Review the amounts before approval." />
          <StatusBadge label="Validated" tone="green" />
        </div>
        <RecipientTable recipients={recipients} amount={amount} onEditRecipient={onEditRecipient} />
      </section>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <Text as="h2" variant="small" className="font-semibold text-app-dark-purple">Validation complete</Text>
        <Text as="p" variant="caption" className="mt-1">Both wallets are valid, recipients are unique and the USDC balance covers this batch. No funds have moved.</Text>
        <div className="mt-4 flex flex-wrap gap-2">
          <AppButton onClick={onReviewApproval} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Review business approval
          </AppButton>
          <AppButton onClick={() => onEditRecipient(recipients[0]?.id ?? "")} variant="outline" color="#111827" className="rounded-lg">
            Edit recipient details
          </AppButton>
          <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">
            Back to schedule
          </AppButton>
        </div>
      </section>
      <Text as="p" variant="caption">Audit trail · Draft generated · Recipient checks passed · Awaiting manual business approval</Text>
    </>
  )
}

function BusinessApprovalView({
  payrollName,
  startDate,
  recipients,
  amount,
  onApprove,
  onReject,
  onEditRecipient,
}: {
  payrollName: string
  startDate: string
  recipients: MockPayrollRecipient[]
  amount: string
  onApprove: () => void
  onReject: () => void
  onEditRecipient: (id: string) => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.8fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Awaiting your approval" tone="purple" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{amount} USDC</Text>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <ReviewField label="Schedule" value={payrollName} />
            <ReviewField label="Period / payment" value={`Monthly · ${formatDate(startDate)}`} />
            <ReviewField label="Recipients" value={`${recipients.length} · Duplicate check passed`} />
            <ReviewField label="Requested by" value={mockFundingReview.createdBy} />
          </dl>
        </section>
        <FundingCard />
      </div>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title={`Recipients · ${recipients.length}`} description="Confirm the people, amounts and funding for this run." />
        <RecipientTable recipients={recipients} amount={amount} onEditRecipient={onEditRecipient} />
      </section>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title="Approver" description="Approval does not sign or submit a transaction." />
        <div className="mt-3 max-w-md">
          <ReviewField label="Approver" value="Lucy · Finance admin" />
        </div>
        <Text as="p" variant="caption" className="mt-3">I have reviewed {recipients.length} recipients and the {amount} USDC total.</Text>
        <div className="mt-4 flex flex-wrap gap-2">
          <AppButton onClick={onApprove} className="rounded-lg bg-app-black hover:bg-app-black/90">Approve batch</AppButton>
          <AppButton onClick={onReject} variant="outline" color="#111827" className="rounded-lg">Reject batch</AppButton>
          <AppButton onClick={() => onEditRecipient(recipients.find((recipient) => recipient.id === "marcus")?.id ?? recipients[0]?.id ?? "")} variant="outline" color="#111827" className="rounded-lg">Edit recipients</AppButton>
        </div>
      </section>
      <AuditTimeline items={["03 Oct · Draft generated by schedule", "05 Oct · Recipient checks passed · 2 unique wallets", "05 Oct · Awaiting business approval"]} />
    </>
  )
}

function ApprovalRejectedView({ onReviewRecipient, onBack }: { onReviewRecipient: () => void; onBack: () => void }) {
  return (
    <section className="max-w-3xl rounded-xl border border-app-grey bg-white p-6">
      <StatusBadge label="Approval rejected" tone="red" />
      <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">Verify Marcus&apos;s wallet before resubmitting</Text>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <ReviewField label="Decision" value="05 Oct 2026 · 09:00 UTC" />
        <ReviewField label="Batch status" value="Returned for recipient review" />
      </dl>
      <Notice className="mt-4">No authorization request was created. No funds moved. Recipient edits invalidate prior approval and any authorization request.</Notice>
      <div className="mt-5 flex flex-wrap gap-2">
        <AppButton onClick={onReviewRecipient} className="rounded-lg bg-app-black hover:bg-app-black/90">Review recipient details</AppButton>
        <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">Back to schedule</AppButton>
      </div>
    </section>
  )
}

function AuthorizePayrollView({
  payrollName,
  recipients,
  amount,
  onAuthorize,
  onReject,
  onExpire,
  onCancel,
}: {
  payrollName: string
  recipients: MockPayrollRecipient[]
  amount: string
  onAuthorize: () => void
  onReject: () => void
  onExpire: () => void
  onCancel: () => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Approved by Lucy" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Soroban request</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Contract" value="CPAY...A9K4" />
            <ReviewField label="Method" value="execute_payroll" />
            <ReviewField label="Batch hash" value="PAY-2026-1005" />
            <ReviewField label="Recipients" value={`${recipients.length} · ${amount} USDC`} />
            <ReviewField label="Request lifetime" value="5 minutes" />
            <ReviewField label="Expires" value="05 Oct · 09:05 UTC" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Approval covers exactly these recipients. Changing a recipient invalidates this approval and signature.</Text>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Simulated signing sheet" tone="purple" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Authorize {amount} USDC</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Wallet" value="Freighter · GNSA...TBQ2" />
            <ReviewField label="Network" value="Stellar Testnet" />
            <ReviewField label="Recipients" value={`${recipients.length} · Validated`} />
            <ReviewField label="Network estimate" value="0.14 XLM · separate asset" />
            <ReviewField label="Balance after" value="450.00 USDC" />
          </dl>
          <Notice className="mt-4">This is a mock signing request, not an actual wallet connection.</Notice>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onAuthorize} className="rounded-lg bg-app-black hover:bg-app-black/90">Authorize simulated payroll</AppButton>
            <AppButton onClick={onCancel} variant="outline" color="#111827" className="rounded-lg">Cancel</AppButton>
          </div>
        </section>
      </div>
      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onReject} variant="outline" color="#111827" className="rounded-lg">Simulate wallet rejection</AppButton>
        <AppButton onClick={onExpire} variant="outline" color="#111827" className="rounded-lg">Simulate request expiry</AppButton>
      </div>
      <RecipientSnapshot recipients={recipients} />
      <AuditTimeline items={["05 Oct · 09:00 Business approved · Lucy", "05 Oct · 09:00 Signing request created · waiting for wallet"]} />
    </>
  )
}

function WalletRequestRejectedView({ amount, onReturnToApproval, onBack }: { amount: string; onReturnToApproval: () => void; onBack: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Signature rejected" tone="red" />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">Nothing was authorized</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Batch" value="PAY-2026-1005" />
            <ReviewField label="Payment total" value={`${amount} USDC`} />
            <ReviewField label="Funds moved" value="0.00 USDC" />
            <ReviewField label="Current balance" value="7,500.00 USDC" />
          </dl>
          <Notice className="mt-4">Wallet action was rejected. The business approval can be reviewed before requesting a fresh signature.</Notice>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">A fresh request is required</Text>
          <Text as="p" variant="caption" className="mt-2">Recheck the batch and request a new authorization. Recipient edits require revalidation and invalidate the previous approval.</Text>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onReturnToApproval} className="rounded-lg bg-app-black hover:bg-app-black/90">Return to business approval</AppButton>
            <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">Back to schedule</AppButton>
          </div>
        </section>
      </div>
      <AuditTimeline items={["05 Oct · 09:00 Business approved · Lucy", "05 Oct · 09:02 Wallet rejected request · no transaction submitted"]} />
    </>
  )
}

function AuthorizationExpiredView({ amount, onRequestNew, onBack }: { amount: string; onRequestNew: () => void; onBack: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Request expired" tone="orange" />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">Request is no longer valid</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Batch" value="PAY-2026-1005" />
            <ReviewField label="Payment total" value={`${amount} USDC`} />
            <ReviewField label="Funds moved" value="0.00 USDC" />
            <ReviewField label="Current balance" value="7,500.00 USDC" />
            <ReviewField label="Request expired" value="05 Oct 2026 · 09:05 UTC" />
          </dl>
          <Notice className="mt-4">Authorization expired before execution. No transaction was submitted.</Notice>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">A fresh request is required</Text>
          <Text as="p" variant="caption" className="mt-2">The previous signature request is invalid. Review the current batch before requesting another one.</Text>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onRequestNew} className="rounded-lg bg-app-black hover:bg-app-black/90">Request new authorization</AppButton>
            <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">Back to schedule</AppButton>
          </div>
        </section>
      </div>
      <AuditTimeline items={["05 Oct · 09:00 Business approved · Lucy", "05 Oct · 09:05 Authorization expired · request invalidated"]} />
    </>
  )
}

function ExecutingPayrollView({
  amount,
  onFailSubmission,
  onPartialFailure,
  onPaid,
}: {
  amount: string
  onFailSubmission: () => void
  onPartialFailure: () => void
  onPaid: () => void
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Pending confirmation" tone="purple" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">{amount} USDC</Text>
          <Text as="p" variant="caption" className="mt-1">2 recipients · October studio payroll</Text>
          <ol className="mt-4 space-y-3 border-t border-app-grey pt-4">
            {["Business approval received · Lucy", "Simulated Soroban request signed", "Broadcasting to Stellar Testnet", "Waiting for confirmation…"].map((step, index) => (
              <li key={step} className="flex items-center gap-2 text-sm text-app-dark-purple">
                <span className="flex size-5 items-center justify-center rounded-full bg-app-light-primary text-[11px] font-semibold text-app-primary">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <AppButton onClick={onPaid} className="mt-4 rounded-lg bg-app-black hover:bg-app-black/90">Simulate full confirmation</AppButton>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">One batch, one execution</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Batch" value="PAY-2026-1005" />
            <ReviewField label="Idempotency key" value="PAY-2026-1005-v1" />
            <ReviewField label="Batch status" value="Locked · Pending" />
            <ReviewField label="Contract" value="CPAY...A9K4" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Do not resubmit while the outcome is unknown. Check the chain for this batch ID first.</Text>
          <AppButton variant="outline" color="#111827" onClick={onPaid} className="mt-3 rounded-lg">Check chain status</AppButton>
        </section>
      </div>
      <div className="flex flex-wrap gap-2">
        <AppButton variant="outline" color="#111827" onClick={onFailSubmission} className="rounded-lg">Simulate submission failure</AppButton>
        <AppButton variant="outline" color="#111827" onClick={onPartialFailure} className="rounded-lg">Simulate partial failure</AppButton>
      </div>
      <AuditTimeline items={["05 Oct · 09:00:00 Business approved by Lucy", "05 Oct · 09:00:12 Simulated request signed", "05 Oct · 09:00:13 Execution lock acquired · awaiting chain result"]} />
    </>
  )
}

function PayrollNotSubmittedView({ amount, onRetry, onBack }: { amount: string; onRetry: () => void; onBack: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Confirmed not submitted" tone="red" />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">No transaction. No debit.</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Batch" value="PAY-2026-1005" />
            <ReviewField label="Payment total" value={`${amount} USDC`} />
            <ReviewField label="Funds moved" value="0.00 USDC" />
            <ReviewField label="Current balance" value="7,500.00 USDC" />
          </dl>
          <Notice className="mt-4">Submission failed before broadcast. The chain lookup found no transaction for this batch. Do not retry until chain status is confirmed.</Notice>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Chain verification complete</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Contract" value="CPAY...A9K4" />
            <ReviewField label="Batch hash" value="PAY-2026-1005" />
            <ReviewField label="Recipients" value="2 · Validation retained" />
            <ReviewField label="Lookup result" value="Not submitted · safe to retry" />
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onRetry} className="rounded-lg bg-app-black hover:bg-app-black/90">Review approval and retry</AppButton>
            <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">Back to schedule</AppButton>
          </div>
        </section>
      </div>
      <AuditTimeline items={["05 Oct · 09:00 Business approved · Lucy", "05 Oct · 09:01 Chain lookup complete · no transaction found", "Recovery · review approval and request a fresh signature"]} />
    </>
  )
}

function PartialPaymentView({ onRetry, onSchedule }: { onRetry: () => void; onSchedule: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Confirmed · locked" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Elena Vasquez</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Wallet" value="GCFX...R7K2" />
            <ReviewField label="Amount delivered" value="2,800.00 USDC" />
            <ReviewField label="Status" value="Confirmed · cannot be paid again" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Failed · retry eligible" tone="red" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Marcus Chen</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Wallet" value="GBQ3...M9P4" />
            <ReviewField label="Original amount" value="4,250.00 USDC" />
            <ReviewField label="Status" value="Not included in settlement" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Recipient transfer failed before settlement. Retry only Marcus; Elena stays locked.</Text>
        </section>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="p" variant="h3" className="text-app-dark-purple">4,250.00 USDC</Text>
          <Text as="p" variant="caption" className="mt-1">Retry eligible · Marcus only</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Current balance" value="4,700.00 USDC" />
            <ReviewField label="After successful retry" value="450.00 USDC" />
            <ReviewField label="Additional fee estimate" value="0.07 XLM · separate asset" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Safe recovery</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Approver" value="Lucy · Finance admin" />
            <ReviewField label="Original batch key" value="PAY-2026-1005-v1" />
            <ReviewField label="Retry scope" value="Marcus only · attempt 2" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">The original batch remains locked. Only the failed recipient is eligible for retry.</Text>
        </section>
      </div>
      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onRetry} className="rounded-lg bg-app-black hover:bg-app-black/90">Review Marcus retry</AppButton>
        <AppButton onClick={onSchedule} variant="outline" color="#111827" className="rounded-lg">View schedule</AppButton>
      </div>
      <AuditTimeline items={["05 Oct · 09:00 Elena confirmed · 2,800 USDC", "05 Oct · 09:00 Marcus transfer failed · retry eligible"]} />
    </>
  )
}

function RetryReviewView({ onApprove, onCancel }: { onApprove: () => void; onCancel: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Confirmed · locked" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Elena Vasquez</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Wallet" value="GCFX...R7K2" />
            <ReviewField label="Already delivered" value="2,800.00 USDC" />
            <ReviewField label="Retry scope" value="Not included · cannot be paid again" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Revalidated · retry eligible" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Marcus Chen</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Type / wallet" value="Employee · GBQ3...M9P4" />
            <ReviewField label="Unpaid amount" value="4,250.00 USDC" />
            <ReviewField label="Wallet check" value="Revalidated · balance and prior settlement checked" />
          </dl>
        </section>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="p" variant="h3" className="text-app-dark-purple">4,250.00 USDC</Text>
          <Text as="p" variant="caption" className="mt-1">Retry recipient · 1 Marcus only</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Current balance" value="4,700.00 USDC" />
            <ReviewField label="After successful retry" value="450.00 USDC" />
            <ReviewField label="Additional fee estimate" value="0.07 XLM · separate asset" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Manual business approval" />
          <dl className="mt-3 grid gap-3">
            <ReviewField label="Approver" value="Lucy · Finance admin" />
            <ReviewField label="Original batch key" value="PAY-2026-1005-v1" />
            <ReviewField label="Retry scope" value="Marcus only · attempt 2" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">The original batch remains locked. Approval confirms the retry amount and creates a fresh signing request.</Text>
        </section>
      </div>
      <AuditTimeline items={["05 Oct · 09:00 Elena confirmed · 2,800 USDC", "05 Oct · 09:01 Marcus failed · no funds moved", "05 Oct · 09:03 Marcus wallet revalidated"]} />
      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onApprove} className="rounded-lg bg-app-black hover:bg-app-black/90">Approve retry · 4,250 USDC</AppButton>
        <AppButton onClick={onCancel} variant="outline" color="#111827" className="rounded-lg">Cancel retry</AppButton>
      </div>
    </>
  )
}

function RetryAuthorizationView({ onAuthorize, onBack }: { onAuthorize: () => void; onBack: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Retry approved by Lucy" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Soroban retry request</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Contract" value="CPAY...A9K4" />
            <ReviewField label="Method" value="execute_retry" />
            <ReviewField label="Original batch hash" value="PAY-2026-1005-v1" />
            <ReviewField label="Retry scope hash" value="6c72..." />
            <ReviewField label="Retry key" value="Marcus-2-2026-1005" />
            <ReviewField label="Request TTL" value="5 min · expires 09:08 UTC" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Retry reuses the original batch lineage. No new batch is created.</Text>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Simulated signing sheet" tone="purple" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Authorize 4,250.00 USDC</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Recipient" value="Marcus Chen" />
            <ReviewField label="Validated wallet" value="GBQ3...M9P4" />
            <ReviewField label="Pending source" value="GNSA...TBQ2 · Freighter" />
            <ReviewField label="Current / after balance" value="4,700.00 → 450.00 USDC" />
            <ReviewField label="Network estimate" value="0.07 XLM" />
          </dl>
          <Notice className="mt-4">This is a mock signing request, not an actual wallet interaction.</Notice>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={onAuthorize} className="rounded-lg bg-app-black hover:bg-app-black/90">Authorize simulated retry</AppButton>
            <AppButton onClick={onBack} variant="outline" color="#111827" className="rounded-lg">Cancel and review retry</AppButton>
          </div>
        </section>
      </div>
      <RecipientSnapshot recipients={[initialPayrollRecipients[0]]} />
    </>
  )
}

function RetryingPaymentView({ onConfirm, onSchedule }: { onConfirm: () => void; onSchedule: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Retry pending · locked" tone="purple" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">4,250.00 USDC</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Recipient" value="Marcus Chen · Employee" />
            <ReviewField label="Wallet" value="GBQ3...M9P4" />
            <ReviewField label="Retry approval" value="Lucy · Finance admin" />
            <ReviewField label="Fresh authorization" value="Accepted · Marcus only" />
            <ReviewField label="Network fee estimate" value="0.07 XLM" />
            <StatusBadge label="Waiting for confirmation" tone="grey" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Confirmed · locked" tone="green" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Elena Vasquez</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Wallet" value="GCFX...R7K2" />
            <ReviewField label="Already delivered" value="2,800.00 USDC" />
            <ReviewField label="Retry status" value="Not included in this retry" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">No second transfer is created for Elena. Repeated retry requests are blocked while Marcus&apos;s attempt is pending.</Text>
        </section>
      </div>
      <section className="rounded-xl border border-app-grey bg-white p-5">
        <SectionTitle title="Checking the recipient settlement" />
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <ReviewField label="Original batch" value="PAY-2026-1005-v1" />
          <ReviewField label="Recipient retry key" value="Marcus-2 · locked" />
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <AppButton onClick={onConfirm} className="rounded-lg bg-app-black hover:bg-app-black/90">Simulate confirmation</AppButton>
          <AppButton onClick={onSchedule} variant="outline" color="#111827" className="rounded-lg">View schedule · retry stays locked</AppButton>
        </div>
      </section>
    </>
  )
}

function PayrollPaidView({ onSchedule, onTransactions, onDuplicate }: { onSchedule: () => void; onTransactions: () => void; onDuplicate: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Completed · 2 of 2 paid" tone="green" />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">7,050.00 USDC</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Batch ID" value="PAY-2026-1005" />
            <ReviewField label="Schedule" value="October studio payroll" />
            <ReviewField label="Settlement date" value="05 Oct 2026 · 09:03 UTC" />
            <ReviewField label="Receipt" value="SET-2026-1005" />
          </dl>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <SectionTitle title="Execution receipt" />
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Source" value="GNSA...TBQ2 · wallet" />
            <ReviewField label="Balance before" value="7,500.00 USDC" />
            <ReviewField label="Remaining balance" value="450.00 USDC" />
            <ReviewField label="Network estimate" value="0.14 XLM · separate asset" />
            <ReviewField label="Latest chain receipt" value="PAY-2026-1005 · Testnet" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Network fees are separate from USDC. A recipient-only retry may require an additional 0.07 XLM.</Text>
        </section>
      </div>
      <RecipientSnapshot recipients={initialPayrollRecipients} />
      <AuditTimeline items={["05 Oct · 09:00 Schedule batch generated", "05 Oct · 09:01 Business approved · Soroban authorization accepted", "05 Oct · 09:03 Both recipient settlements confirmed · batch locked"]} />
      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onTransactions} className="rounded-lg bg-app-black hover:bg-app-black/90">View transactions</AppButton>
        <AppButton onClick={onDuplicate} variant="outline" color="#111827" className="rounded-lg">Generate October again</AppButton>
        <AppButton onClick={onSchedule} variant="outline" color="#111827" className="rounded-lg">View schedule</AppButton>
      </div>
    </>
  )
}

function DuplicatePayrollBlockedView({ onViewOriginal, onTransactions }: { onViewOriginal: () => void; onTransactions: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Already executed" tone="orange" />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">0 new transfers</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Schedule" value="October studio payroll" />
            <ReviewField label="Period" value="October 2026" />
            <ReviewField label="Unique batch" value="PAY-2026-1005" />
            <ReviewField label="Idempotency key" value="PAY-2026-1005-v1" />
          </dl>
          <Notice className="mt-4">A batch already exists for this schedule and period. The existing completion record is shown instead of creating another transfer.</Notice>
        </section>
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <StatusBadge label="Original batch complete" tone="green" />
          <Text as="p" variant="h3" className="mt-3 text-app-dark-purple">7,050.00 USDC</Text>
          <dl className="mt-4 grid gap-3">
            <ReviewField label="Confirmed recipients" value="2 of 2" />
            <ReviewField label="Settled on" value="05 Oct 2026" />
            <ReviewField label="Current period" value="October 2026" />
          </dl>
          <Text as="p" variant="caption" className="mt-3">Pending and completed batches cannot be replayed. Recipient-level settlement records remain available.</Text>
        </section>
      </div>
      <AuditTimeline items={["05 Oct · 09:03 PAY-2026-1005 completed", "05 Oct · 09:04 Duplicate October request blocked", "Reference · Existing batch PAY-2026-1005-v1"]} />
      <div className="flex flex-wrap gap-2">
        <AppButton onClick={onViewOriginal} className="rounded-lg bg-app-black hover:bg-app-black/90">View original receipt</AppButton>
        <AppButton onClick={onTransactions} variant="outline" color="#111827" className="rounded-lg">View transactions</AppButton>
      </div>
    </>
  )
}

function RecipientSnapshot({ recipients }: { recipients: MockPayrollRecipient[] }) {
  return (
    <section className="rounded-xl border border-app-grey bg-white p-5">
      <SectionTitle title="Recipient snapshot" description="Validated recipients in this payroll batch." />
      <div className="mt-3 divide-y divide-app-grey">
        {recipients.map((recipient) => (
          <div key={recipient.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div>
              <Text as="p" variant="small" className="font-medium text-app-dark-purple">{recipient.name} · {recipient.wallet}</Text>
              <Text as="p" variant="caption">{recipient.role}</Text>
            </div>
            <Text as="p" variant="small" className="font-medium text-app-dark-purple">{formatAmount(recipient.amount)} USDC</Text>
          </div>
        ))}
      </div>
    </section>
  )
}

function AuditTimeline({ items }: { items: string[] }) {
  return (
    <section className="rounded-xl border border-app-grey bg-white p-5">
      <SectionTitle title="Audit timeline" />
      <ol className="mt-3 space-y-2">
        {items.map((item) => <li key={item}><Text as="p" variant="caption">{item}</Text></li>)}
      </ol>
    </section>
  )
}

function EmptySchedule({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="max-w-4xl rounded-xl border border-app-grey bg-white p-6 sm:p-8">
      <StatusBadge label="No schedules" tone="purple" />
      <Text as="h2" variant="h3" className="mt-4 text-app-dark-purple">A reliable payday starts here</Text>
      <Text as="p" variant="small" className="mt-2 max-w-2xl">
        Create a recurring schedule, add your recipients and review each draft batch before payments are authorized.
      </Text>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <StepNote number="01" title="Set a schedule" detail="Monthly cadence and draft timing." />
        <StepNote number="02" title="Review each batch" detail="Validate recipients and amounts." />
        <StepNote number="03" title="Authorize securely" detail="Simulate execution on Stellar Testnet." />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <AppButton onClick={onCreate} className="rounded-lg bg-app-black hover:bg-app-black/90">Create recurring payroll</AppButton>
        <AppButton render={<Link href="/app/business-dashboard" />} variant="outline" color="#111827" className="rounded-lg">Back to dashboard</AppButton>
      </div>
    </section>
  )
}

function FundingCard() {
  return (
    <section className="rounded-xl border border-app-grey bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle title="Approval and funding" description="A human approval is required before each payment." />
        <ShieldCheck className="size-5 shrink-0 text-app-primary" />
      </div>
      <StatusBadge label="Manual approval each run" tone="purple" className="mt-4" />
      <div className="mt-4 grid gap-3">
        <ReviewField label="Create draft batch" value="2 days before each payment" />
        <ReviewField label="Created by" value={mockFundingReview.createdBy} />
        <ReviewField label="Funding wallet" value={mockBusinessDashboard.walletAddress} />
        <div className="flex justify-between gap-4 border-t border-app-grey pt-3 text-sm">
          <span className="text-app-grey-light">Available balance</span>
          <span className="font-medium text-app-dark-purple">{formatAmount(mockFundingReview.available)} USDC</span>
        </div>
      </div>
      <Text as="p" variant="caption" className="mt-3">
        Scheduling never authorizes a transfer. The batch must be reviewed and signed after approval.
      </Text>
    </section>
  )
}

function RecipientTable({
  recipients,
  amount,
  onEditRecipient,
}: {
  recipients: MockPayrollRecipient[]
  amount: string
  onEditRecipient?: (id: string) => void
}) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-app-grey text-xs font-medium text-app-grey-light">
            <th className="px-3 py-3">Recipient / type</th>
            <th className="px-3 py-3">Wallet address</th>
            <th className="px-3 py-3 text-right">Amount (USDC)</th>
            <th className="px-3 py-3 text-right">Validation</th>
          </tr>
        </thead>
        <tbody>
          {recipients.map((recipient) => (
            <tr key={recipient.id} className="border-b border-app-grey last:border-b-0">
              <td className="px-3 py-3">
                <Text as="p" variant="small" className="font-medium text-app-dark-purple">{recipient.name}</Text>
                <Text as="p" variant="caption">{recipient.role}</Text>
              </td>
              <td className="px-3 py-3 font-mono text-xs text-app-dark-purple">{recipient.wallet}</td>
              <td className="px-3 py-3 text-right text-app-dark-purple">{formatAmount(recipient.amount)}</td>
              <td className="px-3 py-3 text-right">
                <div className="inline-flex items-center gap-2">
                  <StatusBadge label={recipient.valid ? "Validated" : "Invalid wallet"} tone={recipient.valid ? "green" : "red"} />
                  {onEditRecipient && (
                    <button type="button" onClick={() => onEditRecipient(recipient.id)} className="text-xs font-medium text-app-primary hover:underline">
                      Edit
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="px-3 pt-3 text-xs text-app-grey-light">Total · {recipients.length} recipients</td>
            <td className="px-3 pt-3 text-right font-semibold text-app-dark-purple">{amount} USDC</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <Text as="h2" variant="small" className="font-semibold text-app-dark-purple">{title}</Text>
      {description && <Text as="p" variant="caption" className="mt-1">{description}</Text>}
    </div>
  )
}

function ReviewField({ label, value, error = false }: { label: string; value: string; error?: boolean }) {
  return (
    <div className={error ? "rounded-md border border-app-red/30 bg-app-red/5 p-2" : "min-w-0"}>
      <Text as="p" variant="caption">{label}</Text>
      <Text as="p" variant="small" className={error ? "mt-0.5 text-app-red" : "mt-0.5 break-words text-app-dark-purple"}>{value}</Text>
    </div>
  )
}

function Notice({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-2 rounded-lg border border-app-red/25 bg-app-red/5 p-3 ${className}`}>
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-app-red" />
      <Text as="p" variant="small" className="text-app-red">{children}</Text>
    </div>
  )
}

function StepNote({ number, title, detail }: { number: string; title: string; detail: string }) {
  return (
    <div className="border-t-2 border-app-grey pt-3">
      <Text as="p" variant="caption" className="font-semibold text-app-primary">{number}</Text>
      <Text as="p" variant="small" className="mt-1 font-semibold text-app-dark-purple">{title}</Text>
      <Text as="p" variant="caption" className="mt-1">{detail}</Text>
    </div>
  )
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function formatDate(value: string) {
  if (!value) return "Choose a date"
  const [year, month, day] = value.split("-").map(Number)
  return new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)))
}

export { RecurringPayrollWorkflow }
