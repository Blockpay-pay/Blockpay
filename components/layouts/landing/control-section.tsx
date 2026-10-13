"use client"

import * as React from "react"
import { DataTable, type DataTableColumn } from "@/components/reuseables/data-table"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { TabSwitcher } from "@/components/reuseables/tab-switcher"
import { Text } from "@/components/reuseables/text"

interface PayrollRun {
  name: string
  date: string
  recipients: string
  amount: number
  status: "In Progress" | "Complete" | "Pending" | "Approved" | "Rejected"
}

interface Invoice {
  invoice: string
  client: string
  amount: number
  dueDate: string
  status: "Paid" | "Pending" | "Overdue" | "Draft"
}

const payrollRuns: PayrollRun[] = [
  { name: "ByeWind", date: "23,Oct 2026", recipients: "Jun 24, 2026", amount: 942.0, status: "In Progress" },
  { name: "Natali Craig", date: "23,Oct 2026", recipients: "Mar 10, 2026", amount: 881.0, status: "Complete" },
  { name: "Drew Cano", date: "23,Oct 2026", recipients: "Nov 10, 2026", amount: 409.0, status: "Pending" },
  { name: "Orlando Diggs", date: "23,Oct 2026", recipients: "Dec 20, 2026", amount: 953.0, status: "Approved" },
  { name: "Andi Lane", date: "23,Oct 2026", recipients: "Jul 25, 2026", amount: 907.0, status: "Rejected" },
]

const invoices: Invoice[] = [
  { invoice: "INV-1042", client: "Northstar Studio", amount: 1250.0, dueDate: "Aug 12, 2026", status: "Paid" },
  { invoice: "INV-1041", client: "ByeWind Ltd", amount: 640.0, dueDate: "Aug 05, 2026", status: "Pending" },
  { invoice: "INV-1040", client: "Drew Cano LLC", amount: 2300.0, dueDate: "Jul 28, 2026", status: "Overdue" },
  { invoice: "INV-1039", client: "Orlando Diggs Co", amount: 875.0, dueDate: "Jul 20, 2026", status: "Paid" },
  { invoice: "INV-1038", client: "Andi Lane Group", amount: 430.0, dueDate: "Jul 15, 2026", status: "Draft" },
]

const payrollStatusTone: Record<PayrollRun["status"], StatusBadgeTone> = {
  "In Progress": "purple",
  Complete: "green",
  Pending: "blue",
  Approved: "orange",
  Rejected: "grey",
}

const invoiceStatusTone: Record<Invoice["status"], StatusBadgeTone> = {
  Paid: "green",
  Pending: "blue",
  Overdue: "red",
  Draft: "grey",
}

const payrollColumns: DataTableColumn<PayrollRun>[] = [
  {
    key: "name",
    header: "Run Name",
    render: (row) => (
      <div>
        <p className="font-medium">{row.name}</p>
        <p className="text-xs text-app-grey-light">{row.date}</p>
      </div>
    ),
  },
  { key: "recipients", header: "Recipients" },
  { key: "amount", header: "Total Amount", render: (row) => `$${row.amount.toFixed(2)}` },
  { key: "status", header: "Status", render: (row) => <StatusBadge label={row.status} tone={payrollStatusTone[row.status]} /> },
]

const invoiceColumns: DataTableColumn<Invoice>[] = [
  {
    key: "invoice",
    header: "Invoice",
    render: (row) => (
      <div>
        <p className="font-medium">{row.invoice}</p>
        <p className="text-xs text-app-grey-light">{row.client}</p>
      </div>
    ),
  },
  { key: "dueDate", header: "Due Date" },
  { key: "amount", header: "Amount", render: (row) => `$${row.amount.toFixed(2)}` },
  { key: "status", header: "Status", render: (row) => <StatusBadge label={row.status} tone={invoiceStatusTone[row.status]} /> },
]

function ControlSection() {
  const tabs = ["Payroll", "Invoicing"]
  const [activeTab, setActiveTab] = React.useState(tabs[0])

  return (
    <section className="bg-white">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-6 py-20">
        <Text as="h2" variant="h2" className="text-app-primary-dark">
          Engineered for absolute control
        </Text>
        <TabSwitcher tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        {activeTab === "Payroll" ? (
          <DataTable columns={payrollColumns} rows={payrollRuns} rowKey={(row) => row.name} className="w-full" />
        ) : (
          <DataTable columns={invoiceColumns} rows={invoices} rowKey={(row) => row.invoice} className="w-full" />
        )}
      </div>
    </section>
  )
}

export { ControlSection }
