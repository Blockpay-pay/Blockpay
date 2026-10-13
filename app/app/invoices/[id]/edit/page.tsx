import { EditInvoiceForm } from "@/components/layouts/app/edit-invoice-form"

export default async function EditInvoicePage({ params }: PageProps<"/app/invoices/[id]/edit">) {
  const { id } = await params

  return <EditInvoiceForm id={id} />
}
