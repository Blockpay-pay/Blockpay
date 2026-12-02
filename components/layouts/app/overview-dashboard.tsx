"use client"

import Link from "next/link"
import { AppButton } from "@/components/reuseables/app-button"
import { StatCard } from "@/components/reuseables/stat-card"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useDashboardSummary, useInvoices, usePayrollRuns, useProfile } from "@/lib/api/hooks"
import type { InvoiceStatus, PayrollRunStatus } from "@/lib/api/schemas"

const payrollStatusTone: Record<PayrollRunStatus, StatusBadgeTone> = {
  DRAFT: "grey",
  APPROVED: "blue",
  PROCESSING: "purple",
  PAID: "green",
  FAILED: "red",
  CANCELED: "grey",
}

const invoiceStatusTone: Record<InvoiceStatus, StatusBadgeTone> = {
  DRAFT: "grey",
  SENT: "blue",
  PAID: "green",
  OVERDUE: "orange",
  CANCELED: "grey",
}

function OverviewDashboard() {
  const { data: profile } = useProfile()
  const { data: summary, isLoading: isSummaryLoading } = useDashboardSummary()
  const { data: payrollData } = usePayrollRuns()
  const { data: invoiceData } = useInvoices()

  const recentPayrollRuns = (payrollData?.results ?? []).slice(0, 5)
  const recentInvoices = (invoiceData?.results ?? []).slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Overview
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Welcome back{profile?.business_name ? `, ${profile.business_name}` : ""}.
          </Text>
        </div>
        <AppButton render={<Link href="/app/payroll/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
          New payroll
        </AppButton>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard label="USDC paid" value={isSummaryLoading ? "..." : Number(summary?.total_usdc_paid ?? 0).toFixed(2)} />
        <StatCard label="Payroll volume" value={isSummaryLoading ? "..." : Number(summary?.total_payroll_volume ?? 0).toFixed(2)} />
        <StatCard label="Active recipients" value={isSummaryLoading ? "..." : String(summary?.active_recipients_count ?? 0)} />
        <StatCard label="Open invoices" value={isSummaryLoading ? "..." : String(summary?.open_invoices_count ?? 0)} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-app-grey bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <Text as="h3" variant="body" className="font-semibold text-app-dark-purple">
              Recent payroll runs
            </Text>
            <Link href="/app/payroll" className="text-sm text-app-primary hover:underline">
              View all
            </Link>
          </div>
          {recentPayrollRuns.length === 0 ? (
            <Text as="p" variant="small" className="text-app-grey-light">
              No payroll runs yet.
            </Text>
          ) : (
            <div className="flex flex-col gap-2">
              {recentPayrollRuns.map((run) => (
                <Link
                  key={run.id}
                  href={`/app/payroll/${run.id}`}
                  className="flex items-center justify-between rounded-lg border border-app-grey px-3 py-2 text-sm hover:bg-app-grey/10"
                >
                  <span className="font-medium text-app-dark-purple">{run.title}</span>
                  <StatusBadge label={run.status} tone={payrollStatusTone[run.status]} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-app-grey bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <Text as="h3" variant="body" className="font-semibold text-app-dark-purple">
              Recent invoices
            </Text>
            <Link href="/app/invoices" className="text-sm text-app-primary hover:underline">
              View all
            </Link>
          </div>
          {recentInvoices.length === 0 ? (
            <Text as="p" variant="small" className="text-app-grey-light">
              No invoices yet.
            </Text>
          ) : (
            <div className="flex flex-col gap-2">
              {recentInvoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/app/invoices/${invoice.id}`}
                  className="flex items-center justify-between rounded-lg border border-app-grey px-3 py-2 text-sm hover:bg-app-grey/10"
                >
                  <span className="font-medium text-app-dark-purple">{invoice.invoice_number}</span>
                  <StatusBadge label={invoice.status} tone={invoiceStatusTone[invoice.status]} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export { OverviewDashboard }
