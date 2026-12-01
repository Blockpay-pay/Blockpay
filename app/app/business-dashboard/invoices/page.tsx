"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, CircleAlert } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { mockInvoices } from "@/components/layouts/business-dashboard/mock-data"

const currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const statusTone = { Unpaid: "purple", Overdue: "red", Partial: "orange", Paid: "green" } as const
const statusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Unpaid", value: "Unpaid" },
  { label: "Overdue", value: "Overdue" },
  { label: "Partial", value: "Partial" },
  { label: "Paid", value: "Paid" },
]

export default function BusinessInvoicesPage() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const filteredInvoices = mockInvoices.filter((invoice) => {
    const needle = query.trim().toLowerCase()
    const matchesText = !needle || invoice.client.toLowerCase().includes(needle) || invoice.number.toLowerCase().includes(needle)
    const matchesStatus = status === "all" || invoice.status === status
    return matchesText && matchesStatus
  })
  const outstanding = mockInvoices.reduce((sum, invoice) => sum + invoice.total - invoice.paid, 0)
  const collected = mockInvoices.reduce((sum, invoice) => sum + invoice.paid, 0)
  const overdueCount = mockInvoices.filter((invoice) => invoice.status === "Overdue").length

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-dark-purple">{filteredInvoices.length === 0 ? "No matching invoices" : "Invoices"}</Text>
          <Text as="p" variant="small" className="mt-1">{filteredInvoices.length === 0 ? `Filter: ${query || "All clients"} / ${status === "all" ? "All statuses" : status}` : "Track what is owed, collect partial payments, and reconcile automatically."}</Text>
        </div>
        <div className="flex gap-2">
          <AppButton render={<Link href="/app/business-dashboard/invoices" />} className="rounded-lg bg-app-black hover:bg-app-black/90">Dashboard</AppButton>
          <AppButton render={<Link href="/app/business-dashboard/transactions" />} variant="outline" color="#111827" className="rounded-lg">Transactions</AppButton>
        </div>
      </header>

      <section aria-label="Invoice summary" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Summary label="Outstanding" value={`${currency.format(outstanding)} USDC`} note="3 open invoices" />
        <Summary label="Collected this month" value={`${currency.format(collected)} USDC`} note="2 fully paid invoices" />
        <Summary label="Needs attention" value={`${overdueCount} overdue`} note="Follow up with Coder Co." alert />
      </section>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">All invoices</Text>
              <Text as="p" variant="caption" className="mt-1">{filteredInvoices.length} results · sample data</Text>
            </div>
            <StatusBadge label={`${status === "all" ? "All" : status} · ${filteredInvoices.length}`} tone="purple" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
            <AppInput name="invoice-search" placeholder="Search client or invoice number" value={query} onValueChange={setQuery} />
            <AppSelect options={statusOptions} value={status} onValueChange={setStatus} />
          </div>
          {filteredInvoices.length > 0 ? (
            <div className="mt-4 flex flex-col gap-2">
            {filteredInvoices.map((invoice) => {
              const due = invoice.total - invoice.paid
              return (
                <Link key={invoice.id} href={`/app/business-dashboard/invoices/${invoice.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-app-grey p-3 transition-colors hover:bg-app-grey/10 sm:grid-cols-[minmax(0,1.2fr)_minmax(90px,0.7fr)_minmax(100px,0.8fr)_auto_auto]">
                  <div className="min-w-0"><Text as="p" variant="small" className="truncate font-medium text-app-dark-purple">{invoice.number}</Text><Text as="p" variant="caption" className="truncate">{invoice.client}</Text></div>
                  <Text as="p" variant="caption" className="hidden sm:block">{invoice.dueDate}</Text>
                  <Text as="p" variant="small" className="text-right text-app-dark-purple">{currency.format(due)} USDC</Text>
                  <StatusBadge label={invoice.status} tone={statusTone[invoice.status]} />
                  <ArrowRight className="hidden size-4 text-app-grey-light sm:block" />
                </Link>
              )
            })}
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-app-grey p-5">
              <Text as="h3" variant="body" className="font-semibold text-app-dark-purple">Nothing to show in this view</Text>
              <Text as="p" variant="small" className="mt-2">Try the full invoice list to see every client and payment status. Existing invoices and payments are unchanged.</Text>
              <AppButton onClick={() => { setQuery(""); setStatus("all") }} className="mt-4 rounded-lg bg-app-black hover:bg-app-black/90">Clear filters</AppButton>
            </div>
          )}
          <Text as="p" variant="caption" className="mt-3">Payments confirmed on-chain are matched to invoices automatically. Pending and failed attempts never reduce the amount owed.</Text>
        </section>

        <aside className="rounded-xl border border-app-grey bg-white p-5">
          <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Less manual matching</Text>
          <Text as="p" variant="small" className="mt-2">Confirmed incoming payments are matched to their invoice. No manual reconciliation queue is needed.</Text>
          <dl className="mt-4 grid gap-3 border-t border-app-grey pt-4">
            <InfoRow label="Network" value="Stellar Testnet" />
            <InfoRow label="Asset" value="USDC" />
            <InfoRow label="Pending or failed attempts" value="Never reduce the amount owed" />
          </dl>
          <AppButton render={<Link href="/app/business-dashboard/transactions" />} className="mt-4 w-full rounded-lg bg-app-black hover:bg-app-black/90">Open Atlas invoice activity</AppButton>
          <div className="mt-4 flex items-start gap-2 text-app-grey-light"><CircleAlert className="mt-0.5 size-4 shrink-0" /><Text as="p" variant="caption">Sample invoice data for this dashboard. No backend invoice calls are made here.</Text></div>
        </aside>
      </div>
    </div>
  )
}

function Summary({ label, value, note, alert = false }: { label: string; value: string; note: string; alert?: boolean }) {
  return <section className="rounded-xl border border-app-grey bg-white p-4"><Text as="p" variant="caption">{label}</Text><Text as="p" variant="h4" className={`mt-2 ${alert ? "text-app-red" : "text-app-dark-purple"}`}>{value}</Text><Text as="p" variant="caption" className="mt-1">{note}</Text></section>
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-start justify-between gap-3"><Text as="p" variant="caption">{label}</Text><Text as="p" variant="caption" className="max-w-[55%] text-right text-app-dark-purple">{value}</Text></div>
}
