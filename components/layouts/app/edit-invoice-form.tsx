"use client"

import { InvoiceForm } from "@/components/layouts/app/invoice-form"
import { Text } from "@/components/reuseables/text"
import { useInvoice } from "@/lib/api/hooks"

function EditInvoiceForm({ id }: { id: string }) {
  const { data: invoice, isLoading, isError } = useInvoice(id)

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

  return <InvoiceForm mode="edit" initialInvoice={invoice} />
}

export { EditInvoiceForm }
