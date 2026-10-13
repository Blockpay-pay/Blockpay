"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Info, TriangleAlert } from "lucide-react"
import { cn } from "cn"
import { AppButton } from "@/components/reuseables/app-button"
import { AppModal } from "@/components/reuseables/app-modal"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import {
  useApprovePayrollRun,
  useDeletePayrollRun,
  useExecutePayrollRun,
  useNetworkInfo,
  usePayrollRun,
} from "@/lib/api/hooks"
import type { PayrollRunStatus } from "@/lib/api/schemas"
import { connectWallet, signTransactionWithWallet, WalletKitError } from "@/lib/stellar/wallet-kit"
import { buildUsdcPaymentTransaction, submitSignedTransaction } from "@/lib/stellar/payments"

const statusTone: Record<PayrollRunStatus, StatusBadgeTone> = {
  DRAFT: "grey",
  APPROVED: "blue",
  PROCESSING: "purple",
  PAID: "green",
  FAILED: "red",
  CANCELED: "grey",
}

interface PayrollRunDetailProps {
  id: string
}

function PayrollRunDetail({ id }: PayrollRunDetailProps) {
  const router = useRouter()
  const { data: run, isLoading, isError } = usePayrollRun(id)
  const { data: networkInfo } = useNetworkInfo()
  const approvePayrollRun = useApprovePayrollRun(id)
  const executePayrollRun = useExecutePayrollRun(id)
  const deletePayrollRun = useDeletePayrollRun()

  const [executing, setExecuting] = React.useState(false)
  const [executeError, setExecuteError] = React.useState<string | null>(null)

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading payroll run...
      </Text>
    )
  }

  if (isError || !run) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load this payroll run.
      </Text>
    )
  }

  const payableItems = run.items.filter((item) => item.recipient_details?.stellar_address)
  const canExecute = Boolean(networkInfo) && payableItems.length === run.items.length && payableItems.length > 0

  async function handleExecute() {
    if (!networkInfo || !run) return
    setExecuting(true)
    setExecuteError(null)
    try {
      const address = await connectWallet()
      const xdr = await buildUsdcPaymentTransaction({
        network: networkInfo,
        sourcePublicKey: address,
        assetCode: run.token_symbol || "USDC",
        memo: run.memo,
        recipients: payableItems.map((item) => ({
          destination: item.recipient_details!.stellar_address,
          amount: item.amount,
        })),
      })
      const signedXdr = await signTransactionWithWallet(xdr, address, networkInfo.network_passphrase)
      const hash = await submitSignedTransaction({ network: networkInfo, signedXdr })
      executePayrollRun.mutate({ transaction_hash: hash, executed_by_wallet: address })
    } catch (error) {
      setExecuteError(error instanceof WalletKitError ? error.message : "Could not sign or submit this batch.")
    } finally {
      setExecuting(false)
    }
  }

  function handleDelete() {
    deletePayrollRun.mutate(id, { onSuccess: () => router.push("/app/payroll") })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            {run.title}
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            {run.recipient_count} recipients &middot; {Number(run.total_amount).toFixed(2)} {run.token_symbol}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge label={run.status} tone={statusTone[run.status]} />
          {run.status === "DRAFT" && (
            <>
              <AppButton
                disabled={approvePayrollRun.isPending}
                onClick={() => approvePayrollRun.mutate({})}
                className="rounded-lg bg-app-black hover:bg-app-black/90"
              >
                {approvePayrollRun.isPending ? "Approving..." : "Approve"}
              </AppButton>
              <AppModal
                trigger={
                  <AppButton variant="outline" color="#B91C1C" className="rounded-lg">
                    Delete
                  </AppButton>
                }
                title="Delete payroll run"
                description="This cannot be undone."
                footer={
                  <AppButton disabled={deletePayrollRun.isPending} onClick={handleDelete} className="bg-app-red hover:bg-app-red/90">
                    {deletePayrollRun.isPending ? "Deleting..." : "Delete run"}
                  </AppButton>
                }
              />
            </>
          )}
          {run.status === "APPROVED" && (
            <AppModal
              trigger={<AppButton className="rounded-lg bg-app-black hover:bg-app-black/90">Execute payroll</AppButton>}
              title="Execute payroll"
              description="Sign this batch with your Stellar wallet and submit it to Stellar Testnet."
              footer={
                <AppButton
                  disabled={!canExecute || executing || executePayrollRun.isPending}
                  onClick={handleExecute}
                  className="bg-app-black hover:bg-app-black/90"
                >
                  {executing || executePayrollRun.isPending ? "Executing..." : "Connect wallet & execute"}
                </AppButton>
              }
            >
              <div className="flex flex-col gap-2">
                <Text as="p" variant="small">
                  {payableItems.length} of {run.items.length} recipients have a Stellar address on file.
                </Text>
                {!canExecute && (
                  <Text as="p" variant="small" className="text-app-red">
                    Every recipient needs a Stellar address before this batch can be executed.
                  </Text>
                )}
                {executeError && (
                  <Text as="p" variant="small" className="text-app-red">
                    {executeError}
                  </Text>
                )}
                {executePayrollRun.isError && (
                  <Text as="p" variant="small" className="text-app-red">
                    Payment submitted, but could not record the execution. Please try again.
                  </Text>
                )}
              </div>
            </AppModal>
          )}
        </div>
      </div>

      {run.status === "PROCESSING" && <InfoBanner tone="neutral">This payroll run is processing on Stellar Testnet.</InfoBanner>}
      {run.status === "PAID" && (
        <InfoBanner tone="success">
          Paid on Stellar Testnet. Transaction hash: {run.transaction_hash ?? "n/a"}
          {run.ledger_timestamp ? ` \u00b7 ${run.ledger_timestamp}` : ""}
        </InfoBanner>
      )}
      {run.status === "FAILED" && <InfoBanner tone="warning">This payroll run failed to execute.</InfoBanner>}
      {run.status === "CANCELED" && <InfoBanner tone="warning">This payroll run was canceled.</InfoBanner>}


      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_18rem]">
        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-app-grey bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-app-grey text-xs font-medium text-app-grey-light">
                  <th className="px-5 py-3">Recipient</th>
                  <th className="px-5 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {run.items.map((item) => (
                  <tr key={item.id} className="border-b border-app-grey last:border-b-0">
                    <td className="px-5 py-3">
                      <Text as="p" variant="small" className="font-medium text-app-dark-purple">
                        {item.recipient_details?.name ?? `Recipient #${item.recipient}`}
                      </Text>
                      {item.recipient_details?.stellar_address && (
                        <Text as="p" variant="caption" className="font-mono">
                          {item.recipient_details.stellar_address}
                        </Text>
                      )}
                    </td>
                    <td className="px-5 py-3 text-app-dark-purple">
                      {item.amount} {run.token_symbol}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-app-grey bg-white p-5">
            <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
              Record
            </Text>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Memo</dt>
                <dd className="text-app-dark-purple">{run.memo || "\u2014"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Created</dt>
                <dd className="text-app-dark-purple">{run.created_at}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Updated</dt>
                <dd className="text-app-dark-purple">{run.updated_at}</dd>
              </div>
              {run.transaction_hash && (
                <div className="flex justify-between">
                  <dt className="text-app-grey-light">Transaction hash</dt>
                  <dd className="font-mono text-app-dark-purple">{run.transaction_hash}</dd>
                </div>
              )}
              {run.executed_by_wallet && (
                <div className="flex justify-between">
                  <dt className="text-app-grey-light">Executed by</dt>
                  <dd className="font-mono text-app-dark-purple">{run.executed_by_wallet}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="rounded-2xl border border-app-grey bg-white p-4">
          <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
            Summary
          </Text>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Total principal</dt>
              <dd className="font-semibold text-app-dark-purple">
                {Number(run.total_amount).toFixed(2)} {run.token_symbol}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-app-grey-light">Recipients</dt>
              <dd className="text-app-dark-purple">{run.recipient_count}</dd>
            </div>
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

export { PayrollRunDetail }
