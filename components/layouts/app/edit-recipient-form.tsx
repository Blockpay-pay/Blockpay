"use client"

import { RecipientForm } from "@/components/layouts/app/add-recipient-form"
import { Text } from "@/components/reuseables/text"
import { useRecipient } from "@/lib/api/hooks"

function EditRecipientForm({ id }: { id: string }) {
  const { data: recipient, isLoading, isError } = useRecipient(id)

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading recipient...
      </Text>
    )
  }

  if (isError || !recipient) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load this recipient.
      </Text>
    )
  }

  return <RecipientForm mode="edit" initialRecipient={recipient} />
}

export { EditRecipientForm }
