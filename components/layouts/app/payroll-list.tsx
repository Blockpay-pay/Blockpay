"use client"

import * as React from "react"
import Link from "next/link"
import { Banknote } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { DataTable, type DataTableColumn } from "@/components/reuseables/data-table"
import EmptyState from "@/components/reuseables/empty-state"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { usePayrollRuns } from "@/lib/api/hooks"
import type { PayrollRun, PayrollRunStatus } from "@/lib/api/schemas"

const statusTone: Record<PayrollRunStatus, StatusBadgeTone> = {
  DRAFT: "grey",
  APPROVED: "blue",
  PROCESSING: "purple",
  PAID: "green",
  FAILED: "red",
  CANCELED: "grey",
}

const columns: DataTableColumn<PayrollRun>[] = [
  {
    key: "title",
    header: "Run Name",
    render: (row) => (
      <Link href={`/app/payroll/${row.id}`} className="font-medium text-app-dark-purple hover:underline">
        {row.title}
      </Link>
    ),
  },
  { key: "recipient_count", header: "Recipients" },
  { key: "total_amount", header: "Total Amount", render: (row) => `${Number(row.total_amount).toFixed(2)} ${row.token_symbol || "USDC"}` },
  { key: "status", header: "Status", render: (row) => <StatusBadge label={row.status} tone={statusTone[row.status]} /> },
]

function PayrollList() {
  const [query, setQuery] = React.useState("")
  const { data, isLoading, isError } = usePayrollRuns()
  const payrollRuns = data?.results ?? []

  const filtered = payrollRuns.filter((run) => run.title.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Payroll runs
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Create, approve, and track business payroll.
          </Text>
        </div>
        <AppButton render={<Link href="/app/payroll/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Create payroll
        </AppButton>
      </div>

      {isLoading ? (
        <Text as="p" variant="small" className="text-app-grey-light">
          Loading payroll runs...
        </Text>
      ) : isError ? (
        <Text as="p" variant="small" className="text-app-red">
          Could not load payroll runs. Please try again.
        </Text>
      ) : payrollRuns.length === 0 ? (
        <EmptyState
          icon={<Banknote className="size-6" />}
          title="No payroll runs found"
          description="Configure your team payroll to distribute USDC seamlessly on Stellar Soroban smart contracts."
          action={
            <AppButton render={<Link href="/app/payroll/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
              Create your first payroll
            </AppButton>
          }
        />
      ) : (
        <>
          <AppInput
            name="search"
            placeholder="Search payroll runs"
            value={query}
            onValueChange={setQuery}
            className="max-w-xl"
          />

          {filtered.length > 0 ? (
            <DataTable columns={columns} rows={filtered} rowKey={(row) => String(row.id)} />
          ) : (
            <Text as="p" variant="small" className="text-app-grey-light">
              No payroll runs match &ldquo;{query}&rdquo;.
            </Text>
          )}
        </>
      )}
    </div>
  )
}

export { PayrollList }

