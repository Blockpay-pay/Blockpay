import { InvoiceDetail } from "@/components/layouts/app/invoice-detail"

export default async function InvoiceDetailPage({ params }: PageProps<"/app/invoices/[id]">) {
  const { id } = await params

  return <InvoiceDetail id={id} />
}
