"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type {
  Invoice,
  InvoicePartialRequest,
  InvoicePaymentRequest,
  InvoicePaymentsListResponse,
  InvoiceReconcileResponse,
  InvoiceRequest,
  Paginated,
  PayInvoiceRequest,
  ReconciliationSummary,
} from "@/lib/api/schemas"

function useInvoices(page?: number) {
  return useQuery({
    queryKey: queryKeys.invoices(page),
    queryFn: () => apiFetch<Paginated<Invoice>>("invoices/", { query: { page } }),
  })
}

function useInvoice(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.invoice(id),
    queryFn: () => apiFetch<Invoice>(`invoices/${id}/`),
    enabled,
  })
}

function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InvoiceRequest) => apiFetch<Invoice>("invoices/", { method: "POST", body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["invoices"] }),
  })
}

function useUpdateInvoice(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InvoiceRequest) => apiFetch<Invoice>(`invoices/${id}/`, { method: "PUT", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.invoice(id), data)
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
    },
  })
}

function usePartialUpdateInvoice(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InvoicePartialRequest) =>
      apiFetch<Invoice>(`invoices/${id}/`, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.invoice(id), data)
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
    },
  })
}

function useDeleteInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => apiFetch<void>(`invoices/${id}/`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.invoice(id) })
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
    },
  })
}

function useInvoicePayments(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.invoicePayments(id),
    queryFn: () => apiFetch<InvoicePaymentsListResponse>(`invoices/${id}/payments/`),
    enabled,
  })
}

function useReconcileInvoice(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InvoicePaymentRequest) =>
      apiFetch<InvoiceReconcileResponse>(`invoices/${id}/reconcile/`, { method: "POST", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.invoice(id), data.invoice)
      queryClient.setQueryData(queryKeys.invoicePayments(id), (current: InvoicePaymentsListResponse | undefined) => {
        if (!current) return current
        return {
          ...current,
          paid_amount: data.invoice.paid_amount,
          remaining_balance: data.invoice.remaining_balance,
          status: data.invoice.status,
          payments: [...current.payments, data.payment],
        }
      })
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      queryClient.invalidateQueries({ queryKey: ["invoice-reconciliation"] })
    },
  })
}

function useInvoiceReconciliationSummary() {
  return useQuery({
    queryKey: queryKeys.invoiceReconciliationSummary,
    queryFn: () => apiFetch<ReconciliationSummary>("invoices/reconciliation-summary/"),
  })
}

function usePayInvoice(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayInvoiceRequest) =>
      apiFetch<Invoice>(`invoices/${id}/pay/`, { method: "POST", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.invoice(id), data)
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
    },
  })
}

export {
  useInvoices,
  useInvoice,
  useInvoicePayments,
  useReconcileInvoice,
  useInvoiceReconciliationSummary,
  useCreateInvoice,
  useUpdateInvoice,
  usePartialUpdateInvoice,
  useDeleteInvoice,
  usePayInvoice,
}
