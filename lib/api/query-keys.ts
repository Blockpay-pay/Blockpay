const queryKeys = {
  profile: ["auth", "profile"] as const,
  dashboardSummary: ["dashboard", "summary"] as const,
  recipients: (page?: number) => ["recipients", { page }] as const,
  recipient: (id: number | string) => ["recipients", id] as const,
  invoices: (page?: number) => ["invoices", { page }] as const,
  invoice: (id: number | string) => ["invoices", id] as const,
  invoicePayments: (id: number | string) => ["invoices", id, "payments"] as const,
  invoiceReconciliationSummary: ["invoice-reconciliation", "summary"] as const,
  payrollRuns: (page?: number) => ["payroll-runs", { page }] as const,
  payrollRun: (id: number | string) => ["payroll-runs", id] as const,
  payrollSchedules: (page?: number) => ["payroll-schedules", { page }] as const,
  payrollSchedule: (id: number | string) => ["payroll-schedules", id] as const,
  payrollScheduleUpcomingCycles: (id: number | string) => ["payroll-schedules", id, "upcoming-cycles"] as const,
  payrollRunPrepareExecution: (id: number | string) => ["payroll-runs", id, "prepare-execution"] as const,
  transactions: (page?: number) => ["transactions", { page }] as const,
  transaction: (id: number | string) => ["transactions", id] as const,
  networkBalance: (address: string) => ["network", "balance", address] as const,
  networkInfo: ["network", "info"] as const,
}

export { queryKeys }
