"use client"

import * as React from "react"
import Link from "next/link"
import { FileText, Search } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { AppSelect } from "@/components/reuseables/app-select"
import { DataTable, type DataTableColumn } from "@/components/reuseables/data-table"
import EmptyState from "@/components/reuseables/empty-state"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useInvoices } from "@/lib/api/hooks"
import type { Invoice, InvoiceStatus } from "@/lib/api/schemas"

const statusTone: Record<InvoiceStatus, StatusBadgeTone> = {
  DRAFT: "grey",
  SENT: "blue",
  PAID: "green",
  OVERDUE: "orange",
  CANCELED: "grey",
}

const statusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "DRAFT" },
  { label: "Sent", value: "SENT" },
  { label: "Paid", value: "PAID" },
  { label: "Overdue", value: "OVERDUE" },
  { label: "Canceled", value: "CANCELED" },
]

const columns: DataTableColumn<Invoice>[] = [
  {
    key: "invoice_number",
    header: "Invoice",
    render: (row) => (
      <Link href={`/app/invoices/${row.id}`} className="font-medium text-app-dark-purple hover:underline">
        {row.invoice_number}
      </Link>
    ),
  },
  { key: "recipient_name", header: "Recipient" },
  { key: "due_date", header: "Due date", render: (row) => row.due_date ?? "Not set" },
  { key: "amount", header: "Amount", render: (row) => `${Number(row.amount).toFixed(2)} USDC` },
  { key: "status", header: "Status", render: (row) => <StatusBadge label={row.status} tone={statusTone[row.status]} /> },
]

function InvoiceList() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const [page, setPage] = React.useState(1)

  const { data, isLoading, isError } = useInvoices(page)
  const invoices = data?.results ?? []

  const filtered = invoices.filter((invoice) => {
    const matchesQuery =
      query.trim().length === 0 ||
      invoice.invoice_number.toLowerCase().includes(query.trim().toLowerCase()) ||
      invoice.recipient_name.toLowerCase().includes(query.trim().toLowerCase())
    const matchesStatus = status === "all" || invoice.status === status
    return matchesQuery && matchesStatus
  })

  const totalsByStatus = (targetStatus: InvoiceStatus) =>
    invoices.filter((invoice) => invoice.status === targetStatus).reduce((sum, invoice) => sum + Number(invoice.amount), 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Invoices
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Create, send and track USDC invoices.
          </Text>
        </div>
        <AppButton render={<Link href="/app/invoices/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Create invoice
        </AppButton>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatTile label="Draft" value={`${totalsByStatus("DRAFT").toFixed(2)} USDC`} />
        <StatTile label="Sent" value={`${totalsByStatus("SENT").toFixed(2)} USDC`} />
        <StatTile label="Paid" value={`${totalsByStatus("PAID").toFixed(2)} USDC`} />
        <StatTile label="Overdue" value={`${totalsByStatus("OVERDUE").toFixed(2)} USDC`} />
      </div>

      {isLoading ? (
        <Text as="p" variant="small" className="text-app-grey-light">
          Loading invoices...
        </Text>
      ) : isError ? (
        <Text as="p" variant="small" className="text-app-red">
          Could not load invoices. Please try again.
        </Text>
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-6" />}
          title="Your first invoice starts here"
          description="Create a USDC invoice and track settlement on Stellar Testnet. No invoices have been created yet."
          action={
            <AppButton render={<Link href="/app/invoices/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
              Create invoice
            </AppButton>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_12rem]">
            <AppInput
              name="search"
              placeholder="Search by invoice number or recipient"
              value={query}
              onValueChange={setQuery}
              icon={<Search className="size-4" />}
            />
            <AppSelect options={statusOptions} value={status} onValueChange={setStatus} />
          </div>

          {filtered.length > 0 ? (
            <DataTable columns={columns} rows={filtered} rowKey={(row) => String(row.id)} />
          ) : (
            <Text as="p" variant="small" className="text-app-grey-light">
              No invoices match your filters.
            </Text>
          )}

          <div className="flex items-center justify-between">
            <Text as="p" variant="caption">
              {data?.count ?? 0} invoices total
            </Text>
            <div className="flex items-center gap-2">
              <AppButton
                variant="outline"
                color="#111827"
                disabled={!data?.previous}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="rounded-lg"
              >
                Previous
              </AppButton>
              <AppButton
                disabled={!data?.next}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg bg-app-black hover:bg-app-black/90"
              >
                Next
              </AppButton>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-app-grey bg-white p-4">
      <Text as="p" variant="caption">
        {label}
      </Text>
      <Text as="p" variant="h3" className="mt-1 text-app-dark-purple">
        {value}
      </Text>
    </div>
  )
}

export { InvoiceList }

