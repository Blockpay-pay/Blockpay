"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { Text } from "@/components/reuseables/text"
import { useCreateInvoice, useRecipients, useUpdateInvoice } from "@/lib/api/hooks"
import type { Invoice } from "@/lib/api/schemas"

interface InvoiceFormProps {
  mode: "create" | "edit"
  initialInvoice?: Invoice
}

function InvoiceForm({ mode, initialInvoice }: InvoiceFormProps) {
  const router = useRouter()
  const createInvoice = useCreateInvoice()
  const updateInvoice = useUpdateInvoice(initialInvoice?.id ?? "")
  const { data: recipientsData } = useRecipients()
  const recipients = recipientsData?.results ?? []

  const [recipientId, setRecipientId] = React.useState(initialInvoice?.recipient ? String(initialInvoice.recipient) : "")
  const [recipientName, setRecipientName] = React.useState(initialInvoice?.recipient_name ?? "")
  const [recipientWallet, setRecipientWallet] = React.useState(initialInvoice?.recipient_wallet ?? "")
  const [invoiceNumber, setInvoiceNumber] = React.useState(initialInvoice?.invoice_number ?? "")
  const [description, setDescription] = React.useState(initialInvoice?.description ?? "")
  const [amount, setAmount] = React.useState(initialInvoice?.amount ?? "")
  const [dueDate, setDueDate] = React.useState(initialInvoice?.due_date ?? "")
  const [submitted, setSubmitted] = React.useState(false)

  const mutation = mode === "edit" ? updateInvoice : createInvoice

  function handleRecipientChange(id: string) {
    setRecipientId(id)
    const recipient = recipients.find((candidate) => String(candidate.id) === id)
    if (recipient) {
      setRecipientName(recipient.name)
      setRecipientWallet(recipient.stellar_address)
    }
  }

  const isValid =
    recipientName.trim().length > 0 &&
    recipientWallet.trim().length > 0 &&
    invoiceNumber.trim().length > 0 &&
    description.trim().length > 0 &&
    amount.trim().length > 0

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!isValid) return

    mutation.mutate(
      {
        recipient: recipientId ? Number(recipientId) : null,
        recipient_name: recipientName,
        recipient_wallet: recipientWallet,
        invoice_number: invoiceNumber,
        description,
        amount,
        due_date: dueDate || null,
      },
      { onSuccess: (invoice) => router.push(`/app/invoices/${invoice.id}`) }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            {mode === "edit" ? `Edit invoice ${initialInvoice?.invoice_number ?? ""}` : "Create invoice"}
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Record a USDC invoice and track its settlement on Stellar Testnet.
          </Text>
        </div>
        <AppButton
          type="submit"
          form="invoice-form"
          disabled={(submitted && !isValid) || mutation.isPending}
          className="rounded-lg bg-app-black hover:bg-app-black/90"
        >
          {mutation.isPending ? "Saving..." : "Save invoice"}
        </AppButton>
      </div>

      <form
        id="invoice-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-2xl border border-app-grey bg-white p-6"
      >
        {recipients.length > 0 && (
          <AppSelect
            label="Existing recipient (optional)"
            options={[
              { label: "None \u2014 enter manually", value: "" },
              ...recipients.map((recipient) => ({ label: recipient.name, value: String(recipient.id) })),
            ]}
            value={recipientId}
            onValueChange={handleRecipientChange}
          />
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppInput
            label="Recipient name *"
            name="recipient-name"
            value={recipientName}
            onValueChange={setRecipientName}
            errorTag={submitted && !recipientName.trim() ? "Required" : undefined}
          />
          <AppInput
            label="Recipient wallet *"
            name="recipient-wallet"
            value={recipientWallet}
            onValueChange={setRecipientWallet}
            errorTag={submitted && !recipientWallet.trim() ? "Required" : undefined}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppInput
            label="Invoice number *"
            name="invoice-number"
            placeholder="INV-2026-1001"
            value={invoiceNumber}
            onValueChange={setInvoiceNumber}
            errorTag={submitted && !invoiceNumber.trim() ? "Required" : undefined}
          />
          <AppInput label="Due date" name="due-date" type="date" value={dueDate ?? ""} onValueChange={setDueDate} />
        </div>

        <AppInput
          label="Amount (USDC) *"
          name="amount"
          placeholder="0.00"
          value={amount}
          onValueChange={setAmount}
          errorTag={submitted && !amount.trim() ? "Required" : undefined}
        />

        <div>
          <label htmlFor="description" className="text-sm font-medium text-app-dark-purple">
            Description *
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className="mt-1.5 w-full rounded-lg border border-app-grey bg-white px-3 py-2 text-sm text-app-dark-purple outline-none placeholder:text-app-grey-light focus:border-app-primary"
          />
        </div>

        {mutation.isError && (
          <Text as="p" variant="small" className="text-app-red">
            Could not save this invoice. Please try again.
          </Text>
        )}
      </form>

      <AppButton render={<Link href="/app/invoices" />} variant="outline" color="#111827" className="w-fit rounded-lg">
        Cancel
      </AppButton>
    </div>
  )
}

export { InvoiceForm }

