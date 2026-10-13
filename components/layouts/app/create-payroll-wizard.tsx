"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { AppButton } from "@/components/reuseables/app-button"
import { AppCheckbox } from "@/components/reuseables/app-checkbox"
import { AppInput } from "@/components/reuseables/app-input"
import { AppModal } from "@/components/reuseables/app-modal"
import { Text } from "@/components/reuseables/text"
import { useApprovePayrollRun, useCreatePayrollRun, useRecipients } from "@/lib/api/hooks"
import type { Recipient } from "@/lib/api/schemas"

const STEP_LABELS = ["Payroll details", "Recipients", "Review and approve"]

interface SelectedRecipient {
  recipientId: number
  name: string
  roleType: string
  walletShort: string
  amount: string
}

function walletShort(address: string) {
  if (address.length <= 10) return address
  return `${address.slice(0, 4)}...${address.slice(-4)}`
}

function CreatePayrollWizard() {
  const router = useRouter()
  const [step, setStep] = React.useState(1)

  const [title, setTitle] = React.useState("")
  const [memo, setMemo] = React.useState("")
  const [tokenSymbol, setTokenSymbol] = React.useState("USDC")

  const [selected, setSelected] = React.useState<SelectedRecipient[]>([])
  const [confirmed, setConfirmed] = React.useState(false)

  const { data: recipientsData } = useRecipients()
  const createPayrollRun = useCreatePayrollRun()
  const approvePayrollRun = useApprovePayrollRun(createPayrollRun.data?.id ?? "")

  const availableRecipients = (recipientsData?.results ?? []).filter(
    (recipient) => !selected.some((item) => item.recipientId === recipient.id)
  )

  const totalRequired = selected.reduce((sum, item) => sum + (Number.parseFloat(item.amount) || 0), 0)

  function addRecipient(recipient: Recipient) {
    setSelected((prev) => [
      ...prev,
      {
        recipientId: recipient.id,
        name: recipient.name,
        roleType: recipient.role_type,
        walletShort: walletShort(recipient.stellar_address),
        amount: recipient.default_amount || "0",
      },
    ])
  }

  function removeRecipient(recipientId: number) {
    setSelected((prev) => prev.filter((item) => item.recipientId !== recipientId))
  }

  function updateAmount(recipientId: number, amount: string) {
    setSelected((prev) => prev.map((item) => (item.recipientId === recipientId ? { ...item, amount } : item)))
  }

  function handleCreateAndApprove() {
    createPayrollRun.mutate(
      {
        title,
        memo: memo || undefined,
        token_symbol: tokenSymbol,
        recipients_input: selected.map((item) => ({ recipient_id: item.recipientId, amount: item.amount })),
      },
      {
        onSuccess: (payrollRun) => {
          approvePayrollRun.mutate(
            {},
            {
              onSuccess: () => router.push(`/app/payroll/${payrollRun.id}`),
              onError: () => router.push(`/app/payroll/${payrollRun.id}`),
            }
          )
        },
      }
    )
  }

  const isSubmitting = createPayrollRun.isPending || approvePayrollRun.isPending

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Create payroll
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Step {step} of 3 &middot; {STEP_LABELS[step - 1]}
          </Text>
        </div>
        {step === 1 && (
          <AppButton disabled={!title.trim()} onClick={() => setStep(2)} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Next
          </AppButton>
        )}
        {step === 2 && (
          <AppButton disabled={selected.length === 0} onClick={() => setStep(3)} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Continue to review
          </AppButton>
        )}
      </div>

      <div className="flex gap-1.5">
        {[1, 2, 3].map((segment) => (
          <div key={segment} className={`h-1.5 flex-1 rounded-full ${segment <= step ? "bg-app-black" : "bg-app-grey"}`} />
        ))}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-4 rounded-2xl border border-app-grey bg-white p-6">
          <AppInput label="Payroll title" name="title" placeholder="Monthly studio payroll" value={title} onValueChange={setTitle} />
          <AppInput label="Memo (optional)" name="memo" placeholder="Reference note" value={memo} onValueChange={setMemo} />
          <AppInput label="Token symbol" name="token-symbol" value={tokenSymbol} onValueChange={setTokenSymbol} />
        </div>
      )}

      {step === 2 && (
        <div className="rounded-2xl border border-app-grey bg-white p-5">
          <Text as="h3" variant="body" className="mb-3 font-semibold text-app-dark-purple">
            Recipient list
          </Text>

          {selected.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <Text as="p" variant="small" className="text-app-grey-light">
                No members selected from your team.
              </Text>
              <AppModal
                trigger={
                  <AppButton variant="outline" color="#111827" className="rounded-lg">
                    <Plus className="size-4" />
                    Add recipient
                  </AppButton>
                }
                title="Add recipient"
              >
                <RecipientPicker recipients={availableRecipients} onSelect={addRecipient} />
              </AppModal>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-[1fr_auto_auto] gap-3 text-xs font-medium text-app-grey-light">
                <span>Recipient</span>
                <span>Details</span>
                <span className="text-right">Amount</span>
              </div>
              {selected.map((item) => (
                <div key={item.recipientId} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-app-grey pt-3">
                  <div>
                    <Text as="p" variant="small" className="font-medium text-app-dark-purple">
                      {item.name}
                    </Text>
                    <Text as="p" variant="caption">
                      {item.roleType}
                    </Text>
                  </div>
                  <Text as="span" variant="small" className="font-mono text-app-grey-light">
                    {item.walletShort}
                  </Text>
                  <div className="flex items-center gap-2">
                    <input
                      value={item.amount}
                      onChange={(event) => updateAmount(item.recipientId, event.target.value)}
                      className="w-20 rounded-lg border border-app-grey px-2 py-1 text-right text-sm text-app-dark-purple outline-none focus:border-app-primary"
                    />
                    <button type="button" onClick={() => removeRecipient(item.recipientId)} aria-label={`Remove ${item.name}`} className="text-app-grey-light hover:text-app-red">
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <AppModal
                trigger={
                  <AppButton variant="outline" color="#111827" className="w-fit rounded-lg">
                    <Plus className="size-4" />
                    Add recipient
                  </AppButton>
                }
                title="Add recipient"
              >
                <RecipientPicker recipients={availableRecipients} onSelect={addRecipient} />
              </AppModal>
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-app-grey bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-app-grey text-xs font-medium text-app-grey-light">
                  <th className="px-5 py-3">Recipient / wallet</th>
                  <th className="px-5 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {selected.map((item) => (
                  <tr key={item.recipientId} className="border-b border-app-grey last:border-b-0">
                    <td className="px-5 py-3">
                      <Text as="p" variant="small" className="font-medium text-app-dark-purple">
                        {item.name}
                      </Text>
                      <Text as="p" variant="caption">
                        {item.roleType} &middot; {item.walletShort}
                      </Text>
                    </td>
                    <td className="px-5 py-3 text-app-dark-purple">
                      {item.amount} {tokenSymbol}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-app-grey bg-white p-5">
            <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
              Run details
            </Text>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Run name</dt>
                <dd className="text-app-dark-purple">{title || "Untitled payroll"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Total principal</dt>
                <dd className="text-app-dark-purple">
                  {totalRequired.toFixed(2)} {tokenSymbol}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-app-grey-light">Recipients</dt>
                <dd className="text-app-dark-purple">{selected.length}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-app-grey bg-white p-5">
            <AppCheckbox
              checked={confirmed}
              onCheckedChange={setConfirmed}
              label="I have reviewed the recipients, amounts and Stellar Testnet wallets."
            />
            {(createPayrollRun.isError || approvePayrollRun.isError) && (
              <Text as="p" variant="small" className="mt-3 text-app-red">
                Could not create or approve this payroll run. Please try again.
              </Text>
            )}
            <div className="mt-4 flex items-center gap-2">
              <AppButton variant="outline" color="#111827" onClick={() => setStep(2)} className="rounded-lg">
                Back to recipients
              </AppButton>
              <AppButton disabled={!confirmed || isSubmitting} onClick={handleCreateAndApprove} className="rounded-lg bg-app-black hover:bg-app-black/90">
                {isSubmitting ? "Submitting..." : "Create & approve"}
              </AppButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface RecipientPickerProps {
  recipients: Recipient[]
  onSelect: (recipient: Recipient) => void
}

function RecipientPicker({ recipients: options, onSelect }: RecipientPickerProps) {
  return (
    <div className="max-h-96 overflow-y-auto">
      <div className="grid grid-cols-3 gap-3 border-b border-app-grey px-1 pb-2 text-xs font-medium text-app-grey-light">
        <span>Recipient</span>
        <span>Wallet</span>
        <span className="text-right">Default amount</span>
      </div>
      {options.map((recipient) => (
        <Dialog.Close
          key={recipient.id}
          render={
            <button
              type="button"
              onClick={() => onSelect(recipient)}
              className="grid w-full grid-cols-3 items-center gap-3 border-b border-app-grey px-1 py-3 text-left last:border-b-0 hover:bg-app-light-primary/40"
            >
              <span className="text-sm text-app-dark-purple">{recipient.name}</span>
              <span className="font-mono text-sm text-app-primary">{walletShort(recipient.stellar_address)}</span>
              <span className="text-right text-sm text-app-dark-purple">{recipient.default_amount || "0"}</span>
            </button>
          }
        />
      ))}
    </div>
  )
}

export { CreatePayrollWizard }
