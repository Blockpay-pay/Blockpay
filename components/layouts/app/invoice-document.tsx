import { Text } from "@/components/reuseables/text"
import type { Invoice } from "@/lib/api/schemas"

interface InvoiceDocumentProps {
  invoice: Invoice
}

function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  return (
    <div className="rounded-2xl border border-app-grey bg-white p-5">
      <Text as="p" variant="body" className="font-semibold text-app-dark-purple">
        {invoice.invoice_number}
      </Text>

      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <Text as="p" variant="caption" className="font-semibold tracking-wide uppercase">
            Recipient
          </Text>
          <Text as="p" variant="small" className="mt-1 font-medium text-app-dark-purple">
            {invoice.recipient_name}
          </Text>
          <Text as="p" variant="caption" className="font-mono">
            {invoice.recipient_wallet}
          </Text>
        </div>
        <div>
          <Text as="p" variant="caption" className="font-semibold tracking-wide uppercase">
            Due date
          </Text>
          <Text as="p" variant="small" className="mt-1 font-medium text-app-dark-purple">
            {invoice.due_date ?? "Not set"}
          </Text>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-app-grey bg-app-grey/10 p-4">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          Description
        </Text>
        <Text as="p" variant="small" className="mt-1 text-app-grey-light">
          {invoice.description}
        </Text>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl border border-app-grey p-4">
        <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
          Amount
        </Text>
        <Text as="p" variant="h4" className="text-app-dark-purple">
          {Number(invoice.amount).toFixed(2)} USDC
        </Text>
      </div>
    </div>
  )
}

export { InvoiceDocument }

