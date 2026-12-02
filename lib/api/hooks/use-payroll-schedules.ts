"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type {
  Paginated,
  PayrollSchedule,
  PayrollScheduleGenerateBatchRequest,
  PayrollSchedulePartialRequest,
  PayrollScheduleRequest,
  UpcomingCyclesResponse,
} from "@/lib/api/schemas"

function usePayrollSchedules(page?: number) {
  return useQuery({
    queryKey: queryKeys.payrollSchedules(page),
    queryFn: () => apiFetch<Paginated<PayrollSchedule>>("payroll-schedules/", { query: { page } }),
  })
}

function usePayrollSchedule(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payrollSchedule(id),
    queryFn: () => apiFetch<PayrollSchedule>(`payroll-schedules/${id}/`),
    enabled,
  })
}

function useCreatePayrollSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollScheduleRequest) =>
      apiFetch<PayrollSchedule>("payroll-schedules/", { method: "POST", body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] }),
  })
}

function useUpdatePayrollSchedule(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollScheduleRequest) =>
      apiFetch<PayrollSchedule>(`payroll-schedules/${id}/`, { method: "PUT", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollSchedule(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] })
    },
  })
}

function usePartialUpdatePayrollSchedule(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollSchedulePartialRequest) =>
      apiFetch<PayrollSchedule>(`payroll-schedules/${id}/`, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollSchedule(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] })
    },
  })
}

function useDeletePayrollSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => apiFetch<void>(`payroll-schedules/${id}/`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.payrollSchedule(id) })
      queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] })
    },
  })
}

function useGeneratePayrollScheduleBatch(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PayrollScheduleGenerateBatchRequest = {}) =>
      apiFetch<PayrollSchedule>(`payroll-schedules/${id}/generate-batch/`, { method: "POST", body: payload }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollSchedule(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] })
    },
  })
}

function usePausePayrollSchedule(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<PayrollSchedule>(`payroll-schedules/${id}/pause/`, { method: "POST" }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollSchedule(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] })
    },
  })
}

function useResumePayrollSchedule(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<PayrollSchedule>(`payroll-schedules/${id}/resume/`, { method: "POST" }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.payrollSchedule(id), data)
      queryClient.invalidateQueries({ queryKey: ["payroll-schedules"] })
    },
  })
}

function useUpcomingPayrollCycles(id: number | string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payrollScheduleUpcomingCycles(id),
    queryFn: () => apiFetch<UpcomingCyclesResponse>(`payroll-schedules/${id}/upcoming-cycles/`),
    enabled,
  })
}

export {
  usePayrollSchedules,
  usePayrollSchedule,
  useCreatePayrollSchedule,
  useUpdatePayrollSchedule,
  usePartialUpdatePayrollSchedule,
  useDeletePayrollSchedule,
  useGeneratePayrollScheduleBatch,
  usePausePayrollSchedule,
  useResumePayrollSchedule,
  useUpcomingPayrollCycles,
}
