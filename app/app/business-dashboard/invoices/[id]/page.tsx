import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { mockInvoices } from "@/components/layouts/business-dashboard/mock-data"

const currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const statusTone = { Unpaid: "purple", Overdue: "red", Partial: "orange", Paid: "green" } as const

export default async function BusinessInvoiceDetailPage({ params }: PageProps<"/app/business-dashboard/invoices/[id]">) {
  const { id } = await params
  const invoice = mockInvoices.find((candidate) => candidate.id === id)
  if (!invoice) notFound()
  const outstanding = invoice.total - invoice.paid

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
      <header>
        <Link href="/app/business-dashboard/invoices" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-app-grey-light hover:text-app-dark-purple"><ArrowLeft className="size-3.5" />Invoices</Link>
        <Text as="h1" variant="h2" className="text-app-dark-purple">Invoice {invoice.number}</Text>
        <Text as="p" variant="small" className="mt-1">{invoice.client} · {invoice.service} · Due {invoice.dueDate}</Text>
        <div className="mt-3 flex flex-wrap gap-2">
          <AppButton render={<Link href="/app/business-dashboard/invoices" />} className="rounded-lg bg-app-black hover:bg-app-black/90">Dashboard</AppButton>
          <AppButton render={<Link href="/app/business-dashboard/transactions" />} variant="outline" color="#111827" className="rounded-lg">Transactions</AppButton>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex items-center justify-between gap-3"><Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Northstar Studio</Text><StatusBadge label={invoice.status} tone={statusTone[invoice.status]} /></div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div><Text as="p" variant="caption">From</Text><Text as="p" variant="small" className="mt-1 font-medium text-app-dark-purple">Northstar Studio</Text><Text as="p" variant="caption" className="mt-1">billing@northstar.studio</Text></div>
            <div><Text as="p" variant="caption">Bill to</Text><Text as="p" variant="small" className="mt-1 font-medium text-app-dark-purple">{invoice.client}</Text><Text as="p" variant="caption" className="mt-1">{invoice.email}</Text></div>
            <Info label="Issued" value={invoice.issueDate} />
            <Info label="Due" value={invoice.dueDate} />
          </div>
          <div className="mt-5 border-t border-app-grey pt-4">
            <Text as="p" variant="small" className="font-medium text-app-dark-purple">Services</Text>
            <div className="mt-3 flex justify-between gap-3 text-sm"><span className="text-app-grey-light">{invoice.service}</span><span className="text-app-dark-purple">{currency.format(invoice.total)} USDC</span></div>
          </div>
          <dl className="mt-5 grid gap-2 border-t border-app-grey pt-4">
            <Info label="Invoice total" value={`${currency.format(invoice.total)} USDC`} />
            <Info label="Confirmed payments" value={`${currency.format(invoice.paid)} USDC`} />
            <Info label="Outstanding" value={`${currency.format(outstanding)} USDC`} strong />
            <Info label="Network" value="Stellar Testnet · USDC" />
          </dl>
        </section>

        <aside className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Payment progress</Text>
          <Text as="p" variant="h3" className="mt-4 text-app-dark-purple">{invoice.total ? Math.round((invoice.paid / invoice.total) * 100) : 0}% collected</Text>
          <Text as="p" variant="caption" className="mt-1">{currency.format(invoice.paid)} of {currency.format(invoice.total)} USDC confirmed</Text>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-app-grey"><div className="h-full rounded-full bg-app-green" style={{ width: `${invoice.total ? (invoice.paid / invoice.total) * 100 : 0}%` }} /></div>
          <Text as="p" variant="caption" className="mt-3">Partial payments are recorded automatically when they are confirmed on-chain.</Text>
          {outstanding > 0 ? (
            <AppButton render={<Link href={`/app/business-dashboard/invoices/${invoice.id}/pay`} />} className="mt-4 w-full rounded-lg bg-app-black hover:bg-app-black/90">Make a payment</AppButton>
          ) : (
            <StatusBadge label="Fully paid" tone="green" className="mt-4" />
          )}
          <AppButton render={<Link href="/app/business-dashboard/transactions" />} variant="outline" color="#111827" className="mt-2 w-full rounded-lg">All transactions</AppButton>
          <div className="mt-4 border-t border-app-grey pt-4"><Text as="p" variant="caption">Recipient wallet</Text><Text as="p" variant="small" className="mt-1 break-all font-mono text-app-dark-purple">{invoice.wallet}</Text><a href="https://stellar.expert/explorer/testnet" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-app-primary hover:underline">Stellar Testnet explorer <ExternalLink className="size-3" /></a></div>
        </aside>
      </div>
      <Text as="p" variant="caption">Mock invoice view · payment actions on this dashboard do not submit real transfers or call the API.</Text>
    </div>
  )
}

function Info({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className="flex items-center justify-between gap-4 text-sm"><dt className="text-app-grey-light">{label}</dt><dd className={strong ? "font-semibold text-app-dark-purple" : "text-app-dark-purple"}>{value}</dd></div>
}
