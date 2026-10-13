const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.blockpayy.com/api"
const CLIENT_KEY = process.env.NEXT_PUBLIC_BLOCKPAY_CLIENT_KEY ?? "bp_sec_mvp_2026_stellar_live"

const AUTH_TOKEN_STORAGE_KEY = "blockpay.auth_token"

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
}

function setAuthToken(token: string) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
}

function clearAuthToken() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
}

class ApiError extends Error {
  status: number
  body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.body = body
  }
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  query?: Record<string, string | number | boolean | undefined>
  /** Set to false for endpoints that allow anonymous access (e.g. auth/challenge). */
  auth?: boolean
}

function buildUrl(path: string, query?: ApiFetchOptions["query"]) {
  const url = new URL(path.replace(/^\//, ""), `${API_BASE_URL}/`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = "GET", body, query, auth = true } = options

  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (CLIENT_KEY) headers["X-BlockPay-Client-Key"] = CLIENT_KEY
  if (auth) {
    const token = getAuthToken()
    if (token) headers.Authorization = `Token ${token}`
  }

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (response.status === 204) return undefined as T

  const text = await response.text()
  const data = text ? JSON.parse(text) : undefined

  if (!response.ok) {
    throw new ApiError(`Request to ${path} failed with status ${response.status}`, response.status, data)
  }

  return data as T
}

export { apiFetch, ApiError, getAuthToken, setAuthToken, clearAuthToken, API_BASE_URL }
