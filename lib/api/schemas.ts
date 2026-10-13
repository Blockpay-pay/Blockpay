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
  total_volume_paid: string
  payroll_run_count: number
  team_member_count: number
  open_invoice_count: number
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
