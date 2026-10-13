"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type {
  AddPayrollItemRequest,
  ExecutePayrollRunRequest,
  Paginated,
  PayrollRun,
  PayrollRunPartialRequest,
  PayrollRunRequest,
} from "@/lib/api/schemas"

function usePayrollRuns(page?: number) {
  return useQuery({
    queryKey: queryKeys.payrollRuns(page),
    queryFn: () => apiFetch<Paginated<PayrollRun>>("payroll-runs/", { query: { page } }),
  })
}

function usePayrollRun(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payrollRun(id),
    queryFn: () => apiFetch<PayrollRun>(`payroll-runs/${id}/`),
    enabled,
  })
}

function useCreatePayrollRun() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollRunRequest) =>
      apiFetch<PayrollRun>("payroll-runs/", { method: "POST", body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payroll-runs"] }),
  })
}

function useUpdatePayrollRun(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollRunRequest) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/`, { method: "PUT", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollRun(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] })
    },
  })
}

function usePartialUpdatePayrollRun(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollRunPartialRequest) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/`, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollRun(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] })
    },
  })
}

function useDeletePayrollRun() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => apiFetch<void>(`payroll-runs/${id}/`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.payrollRun(id) })
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] })
    },
  })
}

function useAddPayrollItem(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AddPayrollItemRequest) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/add-item/`, { method: "POST", body: payload }),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.payrollRun(id), data),
  })
}

function useRemovePayrollItem(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (itemId: number | string) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/remove-item/${itemId}/`, { method: "POST" }),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.payrollRun(id), data),
  })
}

function useApprovePayrollRun(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    // The docs reuse the create serializer for this request body, which looks like a ReDoc
    // artifact (approving a batch shouldn't require resending `title`); sent empty by default.
    mutationFn: (payload: PayrollRunPartialRequest = {}) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/approve/`, { method: "POST", body: payload }),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.payrollRun(id), data),
  })
}

function usePrepareExecution(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payrollRunPrepareExecution(id),
    queryFn: () => apiFetch<PayrollRun>(`payroll-runs/${id}/prepare-execution/`),
    enabled,
  })
}

function useExecutePayrollRun(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ExecutePayrollRunRequest) =>
      apiFetch<PayrollRun>(`payroll-runs/${id}/execute/`, { method: "POST", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollRun(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] })
    },
  })
}

export {
  usePayrollRuns,
  usePayrollRun,
  useCreatePayrollRun,
  useUpdatePayrollRun,
  usePartialUpdatePayrollRun,
  useDeletePayrollRun,
  useAddPayrollItem,
  useRemovePayrollItem,
  useApprovePayrollRun,
  usePrepareExecution,
  useExecutePayrollRun,
}
