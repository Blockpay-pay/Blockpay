// Types mirror the BlockPay MVP API (https://api.blockpayy.com/api/redoc/).
// Fields marked "inferred" were not fully rendered by ReDoc for that operation;
// verify against the downloadable schema at /api/schema/ before relying on them.

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

export interface ChallengeRequest {
  public_key: string
}

/** inferred: wallet-verify requires a `nonce`, so the challenge response must return one. */
export interface ChallengeResponse {
  nonce: string
}

export interface WalletVerifyRequest {
  public_key: string
  nonce: string
  signature: string
  business_name?: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email?: string
  password: string
  business_name: string
  stellar_wallet?: string
}

/** inferred: login/register/wallet-verify are documented as "returns an auth token". */
export interface AuthTokenResponse {
  token: string
}

/** inferred: shape based on the profile PATCH request fields. */
export interface BusinessProfile {
  id: number
  username: string
  email: string | null
  business_name: string
  stellar_wallet: string | null
  contact_email: string | null
  created_at: string
  updated_at: string
}

export interface UpdateProfileRequest {
  business_name?: string
  stellar_wallet?: string | null
  contact_email?: string | null
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

/** inferred: based on the endpoint description (volume paid, payroll counts, team members, open invoices). */
export interface DashboardSummary {
  business_name: string
  stellar_wallet: string | null
  total_usdc_paid: string
  total_payroll_volume: string
  total_invoice_collected: string
  total_invoice_outstanding: string
  active_recipients_count: number
  active_schedules_count: number
  next_upcoming_payroll_date: string | null
  pending_payrolls_count: number
  open_invoices_count: number
  partial_invoices_count: number
  paid_invoices_count: number
  wallet_balances: Record<string, unknown> | null
}

export interface DashboardSummaryResponse {
  success: boolean
  summary: DashboardSummary
  recent_payrolls: unknown[]
  recent_transactions: unknown[]
}

// ---------------------------------------------------------------------------
// Recipients
// ---------------------------------------------------------------------------

export type RoleType = "employee" | "contractor" | "freelancer"

export interface Recipient {
  id: number
  name: string
  email: string | null
  role_type: RoleType
  stellar_address: string
  default_amount: string
  department: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface RecipientRequest {
  name: string
  email?: string | null
  role_type?: RoleType
  stellar_address: string
  default_amount?: string
  department?: string
  is_active?: boolean
}

export type RecipientPartialRequest = Partial<RecipientRequest>

// ---------------------------------------------------------------------------
// Invoices
// ---------------------------------------------------------------------------

/** "DRAFT" is confirmed by the docs; other values are inferred from the invoice lifecycle. */
export type InvoiceStatus = "DRAFT" | "SENT" | "PAID" | "OVERDUE" | "CANCELED"

export interface Invoice {
  id: number
  recipient: number | null
  recipient_details: Recipient | null
  recipient_name: string
  recipient_wallet: string
  invoice_number: string
  description: string
  amount: string
  paid_amount: string
  remaining_balance: string
  due_date: string | null
  status: InvoiceStatus
  transaction_hash: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceRequest {
  recipient?: number | null
  recipient_name: string
  recipient_wallet: string
  invoice_number: string
  description: string
  amount: string
  due_date?: string | null
}

export type InvoicePartialRequest = Partial<InvoiceRequest>

export interface PayInvoiceRequest {
  transaction_hash: string
}

export interface InvoicePayment {
  id: number
  invoice: number
  invoice_number: string
  tx_hash: string
  amount: string
  payer_wallet: string
  recipient_wallet: string
  paid_at: string
  note: string
  stellar_expert_url: string
  created_at: string
}

export interface InvoicePaymentRequest {
  invoice: number
  tx_hash: string
  amount: string
  payer_wallet: string
  recipient_wallet?: string
  note?: string
}

export interface InvoicePaymentsListResponse {
  success: boolean
  invoice_id: number
  invoice_number: string
  amount: string
  paid_amount: string
  remaining_balance: string
  status: string
  payments: InvoicePayment[]
}

export interface InvoiceReconcileResponse {
  success: boolean
  message: string
  invoice: Invoice
  payment: InvoicePayment
  stellar_expert_url: string
}

export interface ReconciliationSummary {
  total_invoiced: string
  total_collected: string
  total_outstanding: string
  total_invoices_count: number
  pending_invoices_count: number
  partially_paid_invoices_count: number
  paid_invoices_count: number
  recent_payments: InvoicePayment[]
}

// ---------------------------------------------------------------------------
// Payroll
// ---------------------------------------------------------------------------

/** "DRAFT" is confirmed by the docs; other values are inferred from the run lifecycle. */
export type PayrollRunStatus = "DRAFT" | "APPROVED" | "PROCESSING" | "PAID" | "FAILED" | "CANCELED"

export interface PayrollItem {
  id: number
  recipient: number
  recipient_details?: Recipient
  amount: string
  created_at?: string
  updated_at?: string
}

export interface PayrollItemCreateInput {
  recipient_id: number
  amount: string
}

export interface PayrollRun {
  id: number
  title: string
  memo: string
  token_symbol: string
  token_address: string
  status: PayrollRunStatus
  total_amount: string
  recipient_count: number
  soroban_batch_id: number | null
  transaction_hash: string | null
  executed_by_wallet: string | null
  ledger_timestamp: string | null
  items: PayrollItem[]
  created_at: string
  updated_at: string
}

export interface PayrollRunRequest {
  title: string
  memo?: string
  token_symbol?: string
  token_address?: string
  recipients_input?: PayrollItemCreateInput[]
}

export type PayrollRunPartialRequest = Partial<PayrollRunRequest>

export interface AddPayrollItemRequest {
  recipient_id: number
  amount: string
}

export interface ExecutePayrollRunRequest {
  transaction_hash: string
  soroban_batch_id?: number | null
  executed_by_wallet: string
}

export type Frequency = "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY" | (string & {})

export interface PayrollScheduleRecipient {
  id: number
  recipient: number
  recipient_details?: Recipient
  amount: string
  created_at?: string
  updated_at?: string
}

export interface PayrollScheduleRecipientInput {
  recipient_id: number
  amount: string
}

export interface PayrollSchedule {
  id: number
  title: string
  frequency: Frequency
  start_date: string
  next_run_date: string
  end_date: string | null
  token_symbol: string
  token_address: string
  memo_template: string
  is_active: boolean
  auto_generate_batches: boolean
  last_run_at: string | null
  total_amount: string
  recipient_count: number
  recipients: PayrollScheduleRecipient[]
  upcoming_cycles: string[]
  created_at: string
  updated_at: string
}

export interface PayrollScheduleRequest {
  title: string
  frequency?: Frequency
  start_date?: string
  next_run_date?: string
  end_date?: string | null
  token_symbol?: string
  token_address?: string
  memo_template?: string
  is_active?: boolean
  auto_generate_batches?: boolean
  recipients_input?: PayrollScheduleRecipientInput[]
}

export type PayrollSchedulePartialRequest = Partial<PayrollScheduleRequest>

export interface PayrollScheduleGenerateBatchRequest {
  run_date?: string
  force?: boolean
}

export interface UpcomingPayrollCycle {
  run_date: string
  batch_id: number | null
}

export interface UpcomingCyclesResponse {
  schedule_id: number
  upcoming_cycles: (string | UpcomingPayrollCycle)[]
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

/** "PAYROLL_BATCH" is confirmed by the docs; other tx types (e.g. invoice payments) are inferred. */
export type TransactionType = "PAYROLL_BATCH" | "INVOICE_PAYMENT" | (string & {})

/** "SUBMITTED" is confirmed by the docs; other statuses are inferred. */
export type TransactionStatus = "SUBMITTED" | "CONFIRMED" | "FAILED" | (string & {})

export interface Transaction {
  id: number
  payroll_run: number | null
  invoice: number | null
  tx_hash: string
  tx_type: TransactionType
  amount: string
  sender_wallet: string
  recipient_wallet: string
  status: TransactionStatus
  ledger_sequence: number | null
  ledger_closed_at: string | null
  stellar_expert_url: string | null
  created_at: string
}

export interface VerifyTransactionRequest {
  tx_hash: string
}

// ---------------------------------------------------------------------------
// Stellar utilities
// ---------------------------------------------------------------------------

/** inferred: based on the endpoint description ("Check Testnet account balances (XLM and USDC)"). */
export interface NetworkBalance {
  address: string
  xlm_balance: string
  usdc_balance: string
}

/** inferred: based on the endpoint description ("Testnet parameters, USDC issuer/SAC, Horizon/RPC endpoints"). */
export interface NetworkInfo {
  network_passphrase: string
  horizon_url: string
  soroban_rpc_url: string
  usdc_issuer: string
  usdc_contract_address: string
}
