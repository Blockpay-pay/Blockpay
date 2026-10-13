"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { Text } from "@/components/reuseables/text"
import { useCreateRecipient, useRecipients, useUpdateRecipient } from "@/lib/api/hooks"
import type { Recipient, RoleType } from "@/lib/api/schemas"

const typeOptions: { label: string; value: RoleType }[] = [
  { label: "Employee", value: "employee" },
  { label: "Contractor", value: "contractor" },
  { label: "Freelancer", value: "freelancer" },
]

interface RecipientFormProps {
  mode: "create" | "edit"
  initialRecipient?: Recipient
}

function RecipientForm({ mode, initialRecipient }: RecipientFormProps) {
  const router = useRouter()
  const createRecipient = useCreateRecipient()
  const updateRecipient = useUpdateRecipient(initialRecipient?.id ?? "")
  const { data: existing } = useRecipients()

  const [name, setName] = React.useState(initialRecipient?.name ?? "")
  const [roleType, setRoleType] = React.useState<string>(initialRecipient?.role_type ?? "employee")
  const [email, setEmail] = React.useState(initialRecipient?.email ?? "")
  const [stellarAddress, setStellarAddress] = React.useState(initialRecipient?.stellar_address ?? "")
  const [defaultAmount, setDefaultAmount] = React.useState(initialRecipient?.default_amount ?? "")
  const [department, setDepartment] = React.useState(initialRecipient?.department ?? "")

  const mutation = mode === "edit" ? updateRecipient : createRecipient

  const duplicate = existing?.results.find(
    (recipient) =>
      recipient.id !== initialRecipient?.id &&
      recipient.stellar_address.toLowerCase() === stellarAddress.trim().toLowerCase()
  )

  const isValid = name.trim().length > 0 && stellarAddress.trim().length > 0 && !duplicate

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValid) return

    mutation.mutate(
      {
        name,
        email: email || null,
        role_type: roleType as RoleType,
        stellar_address: stellarAddress,
        default_amount: defaultAmount || undefined,
        department: department || undefined,
      },
      {
        onSuccess: (recipient) => router.push(`/app/team/${recipient.id}`),
      }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            {mode === "edit" ? "Edit recipient" : "Add recipient"}
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Add a person or business to your payment directory.
          </Text>
        </div>
        <AppButton
          type="submit"
          form="recipient-form"
          disabled={!isValid || mutation.isPending}
          className="rounded-lg bg-app-black hover:bg-app-black/90"
        >
          {mutation.isPending ? "Saving..." : "Save recipient"}
        </AppButton>
      </div>

      <form
        id="recipient-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-2xl border border-app-grey bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppInput label="Full name" name="full-name" placeholder="Enter legal name" value={name} onValueChange={setName} />
          <AppSelect label="Type" name="type" options={typeOptions} value={roleType} onValueChange={setRoleType} />
        </div>

        <AppInput label="Email" name="email" type="email" placeholder="name@company.com" value={email ?? ""} onValueChange={setEmail} />

        <div>
          <AppInput
            label="Stellar wallet address"
            name="wallet-address"
            placeholder="G..."
            value={stellarAddress}
            onValueChange={setStellarAddress}
            errorTag={duplicate ? "Duplicate" : undefined}
            error={duplicate ? `This wallet address is already registered to "${duplicate.name}".` : undefined}
          />
          {!duplicate && (
            <Text as="p" variant="caption" className="mt-1.5">
              Wallet addresses are validated on Stellar Testnet before saving.
            </Text>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppInput label="Default amount" name="amount" placeholder="0.00" value={defaultAmount} onValueChange={setDefaultAmount} />
          <AppInput label="Department" name="department" placeholder="Design, Engineering..." value={department} onValueChange={setDepartment} />
        </div>

        {mutation.isError && (
          <Text as="p" variant="small" className="text-app-red">
            Could not save this recipient. Please try again.
          </Text>
        )}
      </form>
    </div>
  )
}

export { RecipientForm }

