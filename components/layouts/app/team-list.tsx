"use client"

import * as React from "react"
import Link from "next/link"
import { SlidersHorizontal, UserPlus } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { DataTable, type DataTableColumn } from "@/components/reuseables/data-table"
import EmptyState from "@/components/reuseables/empty-state"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useRecipients } from "@/lib/api/hooks"
import type { Recipient } from "@/lib/api/schemas"

const typeTone: Record<Recipient["role_type"], StatusBadgeTone> = {
  employee: "green",
  contractor: "purple",
  freelancer: "blue",
}

const columns: DataTableColumn<Recipient>[] = [
  {
    key: "name",
    header: "Recipient",
    render: (row) => (
      <Link href={`/app/team/${row.id}`} className="font-medium text-app-dark-purple hover:underline">
        {row.name}
      </Link>
    ),
  },
  {
    key: "stellar_address",
    header: "Wallet",
    render: (row) => <span className="font-mono text-xs text-app-grey-light">{row.stellar_address}</span>,
  },
  {
    key: "default_amount",
    header: "Default amount",
    render: (row) => `$${Number(row.default_amount || 0).toFixed(2)}`,
  },
  {
    key: "role_type",
    header: "Work type",
    render: (row) => <StatusBadge label={row.role_type} tone={typeTone[row.role_type]} />,
  },
]

function TeamList() {
  const [query, setQuery] = React.useState("")
  const { data, isLoading, isError } = useRecipients()
  const recipients = data?.results ?? []

  const filtered = recipients.filter((recipient) => recipient.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Team &amp; recipients
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Manage employees, contractors, and freelancers.
          </Text>
        </div>
        <AppButton render={<Link href="/app/team/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Add recipient
        </AppButton>
      </div>

      {isLoading ? (
        <Text as="p" variant="small" className="text-app-grey-light">
          Loading recipients...
        </Text>
      ) : isError ? (
        <Text as="p" variant="small" className="text-app-red">
          Could not load recipients. Please try again.
        </Text>
      ) : recipients.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="size-6" />}
          title="No recipients added yet"
          description="Create your payment directory to start running payroll or sending single invoices in USDC."
          action={
            <AppButton render={<Link href="/app/team/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
              Add your first recipient
            </AppButton>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <Text as="span" variant="small" className="font-semibold text-app-dark-purple">
              Search
            </Text>
            <AppInput
              name="search"
              placeholder="Search recipients"
              value={query}
              onValueChange={setQuery}
              className="max-w-xl"
            />
            <button
              type="button"
              className="flex w-fit items-center gap-2 rounded-lg border border-app-grey bg-white px-3 py-1.5 text-sm font-medium text-app-dark-purple hover:bg-app-grey/20"
            >
              <SlidersHorizontal className="size-3.5" />
              Filter
            </button>
          </div>

          {filtered.length > 0 ? (
            <DataTable columns={columns} rows={filtered} rowKey={(row) => String(row.id)} />
          ) : (
            <Text as="p" variant="small" className="text-app-grey-light">
              No recipients match &ldquo;{query}&rdquo;.
            </Text>
          )}
        </>
      )}
    </div>
  )
}

export { TeamList }

