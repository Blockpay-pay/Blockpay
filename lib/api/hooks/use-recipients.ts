"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { Paginated, Recipient, RecipientPartialRequest, RecipientRequest } from "@/lib/api/schemas"

function useRecipients(page?: number) {
  return useQuery({
    queryKey: queryKeys.recipients(page),
    queryFn: () => apiFetch<Paginated<Recipient>>("recipients/", { query: { page } }),
  })
}

function useRecipient(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.recipient(id),
    queryFn: () => apiFetch<Recipient>(`recipients/${id}/`),
    enabled,
  })
}

function useCreateRecipient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RecipientRequest) => apiFetch<Recipient>("recipients/", { method: "POST", body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["recipients"] }),
  })
}

function useUpdateRecipient(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RecipientRequest) =>
      apiFetch<Recipient>(`recipients/${id}/`, { method: "PUT", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.recipient(id), data)
      queryClient.invalidateQueries({ queryKey: ["recipients"] })
    },
  })
}

function usePartialUpdateRecipient(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RecipientPartialRequest) =>
      apiFetch<Recipient>(`recipients/${id}/`, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.recipient(id), data)
      queryClient.invalidateQueries({ queryKey: ["recipients"] })
    },
  })
}

function useDeleteRecipient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => apiFetch<void>(`recipients/${id}/`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.recipient(id) })
      queryClient.invalidateQueries({ queryKey: ["recipients"] })
    },
  })
}

export { useRecipients, useRecipient, useCreateRecipient, useUpdateRecipient, usePartialUpdateRecipient, useDeleteRecipient }
