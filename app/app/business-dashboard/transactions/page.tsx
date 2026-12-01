"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowDownRight, ArrowUpRight, CircleHelp, FileText } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { mockBusinessDashboard, mockTransactions } from "@/components/layouts/business-dashboard/mock-data"

const currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function BusinessTransactionsPage() {
  const [showActivity, setShowActivity] = React.useState(true)
  const transactions = showActivity ? mockTransactions : []
  const totalConfirmed = mockTransactions.length

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-10">
      <header>
        <Text as="h1" variant="h2" className="text-app-dark-purple">Transactions</Text>
        <Text as="p" variant="small" className="mt-1">Track payroll debits and invoice collections in one place.</Text>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Metric label="Current balance" value="450.00 USDC" note="After payroll · 05 Oct 2026" icon={<ArrowDownRight className="size-4" />} />
        <Metric label={showActivity ? `${totalConfirmed} confirmed records` : "No activity yet"} value={showActivity ? "Activity timeline · 05–12 Oct 2026" : "Your first transaction starts here"} note={showActivity ? "Later invoice credits are test transactions and do not alter the 05 Oct wallet snapshot." : "When you run payroll or receive invoice payment, the reference, amount and confirmation status will appear here."} icon={showActivity ? <ArrowUpRight className="size-4" /> : <CircleHelp className="size-4" />} />
      </div>

      {transactions.length === 0 ? (
        <section className="rounded-xl border border-app-grey bg-white p-6 sm:p-8">
          <StatusBadge label="No activity yet" tone="purple" />
          <Text as="h2" variant="h3" className="mt-4 text-app-dark-purple">Your first transaction starts here</Text>
          <Text as="p" variant="small" className="mt-2 max-w-2xl">
            When you run payroll or receive invoice payment, the reference, amount and confirmation status will appear in this activity list.
          </Text>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-app-grey/15 p-3"><Text as="p" variant="caption">Business</Text><Text as="p" variant="small" className="mt-1 text-app-dark-purple">{mockBusinessDashboard.businessName}</Text></div>
            <div className="rounded-lg bg-app-grey/15 p-3"><Text as="p" variant="caption">Network</Text><Text as="p" variant="small" className="mt-1 text-app-dark-purple">Stellar Testnet</Text></div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <AppButton render={<Link href="/app/business-dashboard/recurring/new" />} className="rounded-lg bg-app-black hover:bg-app-black/90">Set up recurring payroll</AppButton>
            <AppButton render={<Link href="/app/business-dashboard/invoices" />} variant="outline" color="#111827" className="rounded-lg">View invoices</AppButton>
            <AppButton render={<Link href="/app/business-dashboard" />} variant="outline" color="#111827" className="rounded-lg">Back to overview</AppButton>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-app-grey bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Text as="h2" variant="body" className="font-semibold text-app-dark-purple">Activity · All transaction types</Text>
              <Text as="p" variant="caption" className="mt-1">Confirmed payroll and invoice records.</Text>
            </div>
            <AppButton variant="outline" color="#111827" onClick={() => setShowActivity(false)} className="rounded-lg">Show empty activity</AppButton>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead><tr className="border-b border-app-grey text-xs text-app-grey-light"><th className="px-3 py-3">Date / activity</th><th className="px-3 py-3">Reference</th><th className="px-3 py-3">Recipient</th><th className="px-3 py-3 text-right">USDC amount</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Action</th></tr></thead>
              <tbody>
                {transactions.map((transaction) => {
                  const payroll = transaction.type === "Payroll debit"
                  const invoiceId = transaction.reference === "INV-2026-0901" ? "atlas-branding" : transaction.reference === "INV-2026-0902" ? "coder-consulting" : "blackbird-design"
                  return (
                    <tr key={transaction.reference} className="border-b border-app-grey last:border-b-0">
                      <td className="px-3 py-3"><Text as="p" variant="small" className="font-medium text-app-dark-purple">{transaction.date}</Text><Text as="p" variant="caption">{transaction.type}</Text></td>
                      <td className="px-3 py-3 font-mono text-xs text-app-dark-purple">{transaction.reference}</td>
                      <td className="px-3 py-3 text-app-dark-purple">{transaction.recipient}</td>
                      <td className={`px-3 py-3 text-right font-medium ${transaction.amount > 0 ? "text-app-green" : "text-app-dark-purple"}`}>{transaction.amount > 0 ? "+" : "−"}{currency.format(Math.abs(transaction.amount))}</td>
                      <td className="px-3 py-3"><StatusBadge label={transaction.status} tone="green" /></td>
                      <td className="px-3 py-3">
                        <AppButton render={<Link href={payroll ? "/app/business-dashboard/recurring" : `/app/business-dashboard/invoices/${invoiceId}`} />} variant="outline" color="#111827" className="rounded-lg py-1.5">
                          {payroll ? "View payroll" : "Reconcile invoice"}
                        </AppButton>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AppButton render={<Link href="/app/business-dashboard/recurring" />} variant="outline" color="#111827" className="rounded-lg">View payroll receipt</AppButton>
            <AppButton render={<Link href="/app/business-dashboard/invoices" />} variant="outline" color="#111827" className="rounded-lg"><FileText className="size-4" />View invoices</AppButton>
            <AppButton variant="outline" color="#111827" onClick={() => setShowActivity(false)} className="rounded-lg">Show empty activity</AppButton>
          </div>
        </section>
      )}
    </div>
  )
}

function Metric({ label, value, note, icon }: { label: string; value: string; note: string; icon: React.ReactNode }) {
  return <section className="rounded-xl border border-app-grey bg-white p-5"><div className="flex items-center justify-between"><Text as="p" variant="caption">{label}</Text><span className="text-app-primary">{icon}</span></div><Text as="p" variant="body" className="mt-3 font-semibold text-app-dark-purple">{value}</Text><Text as="p" variant="caption" className="mt-1">{note}</Text></section>
}
