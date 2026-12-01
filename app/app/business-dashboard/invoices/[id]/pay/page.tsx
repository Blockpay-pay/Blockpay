import { InvoicePaymentFlow } from "@/components/layouts/business-dashboard/invoice-payment-flow"

export default async function PartialInvoicePaymentPage({ params }: PageProps<"/app/business-dashboard/invoices/[id]/pay">) {
  const { id } = await params
  return <InvoicePaymentFlow invoiceId={id} />
}
