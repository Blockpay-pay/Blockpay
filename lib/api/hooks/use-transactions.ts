"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { Paginated, Transaction, VerifyTransactionRequest } from "@/lib/api/schemas"

function useTransactions(page?: number) {
  return useQuery({
    queryKey: queryKeys.transactions(page),
    queryFn: () => apiFetch<Paginated<Transaction>>("transactions/", { query: { page } }),
  })
}

function useTransaction(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.transaction(id),
    queryFn: () => apiFetch<Transaction>(`transactions/${id}/`),
    enabled,
  })
}

function useVerifyTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: VerifyTransactionRequest) =>
      apiFetch<Transaction>("transactions/verify/", { method: "POST", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.transaction(data.id), data)
      queryClient.invalidateQueries({ queryKey: ["transactions"] })
    },
  })
}

export { useTransactions, useTransaction, useVerifyTransaction }
