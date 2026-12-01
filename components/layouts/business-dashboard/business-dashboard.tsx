"use client"

import * as React from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, ArrowUpRightFromSquare, FileText, Plus, RefreshCw, WalletCards, WifiOff } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { mockBusinessDashboard } from "@/components/layouts/business-dashboard/mock-data"

const currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function BusinessDashboard() {
  const data = mockBusinessDashboard
  const [syncState, setSyncState] = React.useState<"ready" | "loading" | "error">("ready")

  function refreshWorkspace() {
    setSyncState("loading")
    window.setTimeout(() => setSyncState("ready"), 850)
  }

  if (syncState === "loading") {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
        <Text as="h1" variant="h2" className="text-app-dark-purple">Business dashboard</Text>
        <section className="rounded-xl border border-app-grey bg-white p-6">
          <StatusBadge label="Loading" tone="purple" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">Syncing your business activity</Text>
          <Text as="p" variant="caption" className="mt-1">Refreshing wallet balances, payroll schedules and invoice payments.</Text>
          <div className="mt-5 grid gap-3">
            <div className="h-3 w-full animate-pulse rounded bg-app-grey/70" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-app-grey/70" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-app-grey/70" />
          </div>
          <Text as="p" variant="caption" className="mt-4">No actions are available until your latest balances are confirmed.</Text>
        </section>
      </div>
    )
  }

  if (syncState === "error") {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
        <Text as="h1" variant="h2" className="text-app-dark-purple">Business dashboard</Text>
        <section className="rounded-xl border border-app-grey bg-white p-6">
          <StatusBadge label="Connection interrupted" tone="orange" />
          <Text as="h2" variant="body" className="mt-3 font-semibold text-app-dark-purple">I couldn&apos;t refresh your workspace</Text>
          <Text as="p" variant="small" className="mt-2 max-w-3xl">Your schedules and payment history are safe. The latest wallet balance is unavailable; payment execution is paused to prevent an accidental repeat.</Text>
          <Text as="p" variant="caption" className="mt-3">Last synced · 05 Oct 2026 at 08:58 UTC</Text>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton onClick={refreshWorkspace} className="rounded-lg bg-app-black hover:bg-app-black/90">Try again</AppButton>
            <AppButton render={<Link href="/app/business-dashboard/recurring" />} variant="outline" color="#111827" className="rounded-lg">View saved payroll schedule</AppButton>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-dark-purple">
            Business dashboard
          </Text>
          <Text as="p" variant="small" className="mt-1">
            Good morning, {data.ownerName}. Here&apos;s what needs your attention.
          </Text>
        </div>
        <div className="flex flex-wrap gap-2">
          <AppButton
            render={<Link href="/app/business-dashboard/recurring/new" />}
            className="rounded-lg bg-app-black hover:bg-app-black/90"
          >
            <Plus className="size-4" />
            New recurring payroll
          </AppButton>
          <AppButton
            render={<Link href="/app/business-dashboard/invoices" />}
            variant="outline"
            color="#111827"
            className="rounded-lg bg-white"
          >
            View invoices
          </AppButton>
          <AppButton onClick={refreshWorkspace} variant="outline" color="#111827" className="rounded-lg" aria-label="Refresh business dashboard" title="Refresh business dashboard">
            <RefreshCw className="size-4" />
          </AppButton>
          <AppButton onClick={() => setSyncState("error")} variant="outline" color="#111827" className="rounded-lg">
            <WifiOff className="size-4" />
            Simulate offline
          </AppButton>
        </div>
      </header>

      <section aria-label="Business summary" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricTile
          label="Wallet balance"
          value={`${currency.format(data.walletBalance)} USDC`}
          note="Freighter connected · Stellar Testnet"
          icon={<WalletCards className="size-4" />}
        />
        <MetricTile
          label="Next payroll"
          value={`${currency.format(data.nextPayroll.amount)} USDC`}
          note={`${data.nextPayroll.date} · ${data.nextPayroll.recipients} recipients`}
          icon={<ArrowUpRight className="size-4" />}
        />
        <MetricTile
          label="Outstanding invoices"
          value={`${currency.format(data.outstandingInvoices.total)} USDC`}
          note={`${data.outstandingInvoices.count} invoices · 1 overdue`}
          icon={<FileText className="size-4" />}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_1fr]">
        <div className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">
                Payroll needs your review
              </Text>
              <Text as="p" variant="caption" className="mt-1">
                Recurring payroll drafts are prepared before their payment dates.
              </Text>
            </div>
            <StatusBadge label="1 scheduled" tone="purple" />
          </div>
          <div className="mt-4 divide-y divide-app-grey">
            {data.payrollsForReview.map((payroll) => (
              <div key={payroll.title} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Text as="h3" variant="small" className="font-semibold text-app-dark-purple">
                    {payroll.title}
                  </Text>
                  <StatusBadge label={payroll.status} tone="purple" />
                </div>
                <Text as="p" variant="caption" className="mt-2">
                  {payroll.note}
                </Text>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <Text as="p" variant="small" className="text-app-dark-purple">
                    {payroll.recipients} recipients <span className="text-app-grey-light">·</span>{" "}
                    {currency.format(payroll.amount)} USDC
                  </Text>
                  <AppButton
                    render={<Link href="/app/business-dashboard/recurring" />}
                    className="rounded-lg bg-app-black hover:bg-app-black/90"
                  >
                    Open payroll schedule
                  </AppButton>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">
                Invoice collection
              </Text>
              <Text as="p" variant="caption" className="mt-1">
                Recent invoices and amounts due.
              </Text>
            </div>
            <Link href="/app/business-dashboard/invoices" aria-label="Open invoice dashboard" className="rounded-md p-1 text-app-grey-light hover:bg-app-grey/30 hover:text-app-dark-purple">
              <ArrowUpRightFromSquare className="size-4" />
            </Link>
          </div>
          <div className="mt-4">
            {data.invoiceCollections.map((invoice) => (
              <div key={invoice.number} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-app-grey py-3 first:border-t-0 first:pt-0">
                <div className="min-w-0">
                  <Text as="p" variant="small" className="truncate font-medium text-app-dark-purple">
                    {invoice.client} <span className="font-normal text-app-grey-light">· {invoice.number}</span>
                  </Text>
                  <Text as="p" variant="caption" className="mt-1">
                    {currency.format(invoice.amount)} USDC
                  </Text>
                </div>
                <StatusBadge label={invoice.status} tone={invoice.status === "Overdue" ? "orange" : invoice.status === "Partial" ? "blue" : "purple"} />
              </div>
            ))}
          </div>
          <AppButton
              render={<Link href="/app/business-dashboard/invoices" />}
            variant="outline"
            color="#111827"
            className="mt-2 rounded-lg"
          >
            Open invoice dashboard
          </AppButton>
        </div>
      </section>

      <section className="rounded-xl border border-app-grey bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">
              Recent activity
            </Text>
            <Text as="p" variant="caption" className="mt-1">
              Recent changes across payroll and invoicing.
            </Text>
          </div>
          <AppButton render={<Link href="/app/wallet" />} variant="outline" color="#111827" className="rounded-lg">
            View transaction history
          </AppButton>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {data.activity.map((activity) => (
            <div key={activity.text} className="border-l-2 border-app-primary pl-3">
              <Text as="p" variant="caption" className="font-medium text-app-dark-purple">
                {activity.date}
              </Text>
              <Text as="p" variant="small" className="mt-1 text-app-grey-light">
                {activity.text}
              </Text>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function MetricTile({
  label,
  value,
  note,
  icon,
}: {
  label: string
  value: string
  note: string
  icon: ReactNode
}) {
  return (
    <div className="flex min-h-32 flex-col justify-between rounded-xl bg-app-black p-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <Text as="p" variant="small" className="text-white/75">
          {label}
        </Text>
        <span className="flex size-8 items-center justify-center rounded-full bg-white/10">{icon}</span>
      </div>
      <div>
        <Text as="p" variant="h3" className="mt-3 text-white">
          {value}
        </Text>
        <Text as="p" variant="caption" className="mt-1 text-white/65">
          {note}
        </Text>
      </div>
    </div>
  )
}

export { BusinessDashboard }
