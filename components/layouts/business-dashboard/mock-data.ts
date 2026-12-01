export interface MockPayrollRecipient {
  id: string
  name: string
  role: string
  wallet: string
  amount: number
  valid: boolean
}

export const mockBusinessDashboard = {
  businessName: "Northstar Studio",
  ownerName: "Lucy",
  walletBalance: 7500,
  walletAddress: "GNSA...TBQ2",
  nextPayroll: {
    title: "October studio payroll",
    date: "05 Oct 2026",
    amount: 7050,
    recipients: 2,
    status: "Scheduled",
  },
  outstandingInvoices: {
    total: 9600,
    count: 3,
  },
  payrollsForReview: [
    {
      title: "October studio payroll",
      status: "Scheduled",
      date: "05 Oct 2026",
      recipients: 2,
      amount: 7050,
      note: "Monthly on the 5th at 09:00 UTC. A draft batch is generated 2 days before each payment date.",
    },
  ],
  invoiceCollections: [
    { client: "Atlas Labs", number: "INV-2026-1042", amount: 4000, status: "Unpaid" },
    { client: "Coder Co.", number: "INV-2026-1038", amount: 3600, status: "Overdue" },
    { client: "Blackbird Inc.", number: "INV-2026-1030", amount: 2000, status: "Partial" },
  ],
  activity: [
    { date: "03 Oct", text: "October studio payroll draft prepared · Awaiting recipient validation" },
    { date: "01 Oct", text: "INV-2026-1042 sent to Atlas Labs · 4,000.00 USDC" },
    { date: "30 Sep", text: "September payroll confirmed · 7,050.00 USDC" },
  ],
}

export const initialPayrollRecipients: MockPayrollRecipient[] = [
  { id: "elena", name: "Elena Vasquez", role: "Contractor", wallet: "GCFX...R7K2", amount: 2800, valid: true },
  { id: "marcus", name: "Marcus Chen", role: "Employee", wallet: "GBQ3...M9P4", amount: 4250, valid: true },
]

export const mockFundingReview = {
  available: 7500,
  afterPayment: 450,
  networkFee: "0.14 XLM",
  createdBy: "Lucy · Finance admin",
}

export const mockTransactions = [
  { date: "05 Oct 2026", type: "Payroll debit", reference: "PAY-2026-1005", amount: -7050, status: "Confirmed", recipient: "2 recipients" },
  { date: "08 Oct 2026", type: "Invoice credit", reference: "INV-2026-0901", amount: 1500, status: "Confirmed", recipient: "Atlas Labs" },
  { date: "08 Oct 2026", type: "Invoice credit", reference: "INV-2026-0902", amount: 1000, status: "Confirmed", recipient: "Coder Co." },
  { date: "12 Oct 2026", type: "Invoice credit", reference: "INV-2026-0903", amount: 1500, status: "Confirmed", recipient: "Blackbird Inc." },
]

export interface MockInvoice {
  id: string
  client: string
  number: string
  issueDate: string
  dueDate: string
  service: string
  total: number
  paid: number
  status: "Unpaid" | "Overdue" | "Partial" | "Paid"
  email: string
  wallet: string
}

export const mockInvoices: MockInvoice[] = [
  { id: "atlas-branding", client: "Atlas Labs", number: "INV-2026-1042", issueDate: "01 Oct 2026", dueDate: "15 Oct 2026", service: "Branding sprint", total: 4000, paid: 0, status: "Unpaid", email: "finance@atlaslabs.io", wallet: "GNSA...TBQ2" },
  { id: "coder-consulting", client: "Coder Co.", number: "INV-2026-1038", issueDate: "20 Sep 2026", dueDate: "30 Sep 2026", service: "Consulting services", total: 3600, paid: 0, status: "Overdue", email: "ap@coder.co", wallet: "GNSA...TBQ2" },
  { id: "blackbird-design", client: "Blackbird Inc.", number: "INV-2026-1030", issueDate: "18 Sep 2026", dueDate: "02 Oct 2026", service: "Visual identity", total: 2500, paid: 500, status: "Partial", email: "payables@blackbird.io", wallet: "GNSA...TBQ2" },
  { id: "nimbus-research", client: "Nimbus Health", number: "INV-2026-1015", issueDate: "28 Aug 2026", dueDate: "12 Sep 2026", service: "Research package", total: 1500, paid: 1500, status: "Paid", email: "finance@nimbus.health", wallet: "GNSA...TBQ2" },
  { id: "lumen-tools", client: "Lumen Tools", number: "INV-2026-1012", issueDate: "22 Aug 2026", dueDate: "05 Sep 2026", service: "Design system", total: 2100, paid: 2100, status: "Paid", email: "billing@lumen.tools", wallet: "GNSA...TBQ2" },
]
