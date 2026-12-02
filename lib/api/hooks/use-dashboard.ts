"use client"

import { useQuery } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { DashboardSummary, DashboardSummaryResponse } from "@/lib/api/schemas"

function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: () => apiFetch<DashboardSummaryResponse>("dashboard/summary/").then((response) => response.summary),
  })
}

function useDashboardSummaryResponse() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: () => apiFetch<DashboardSummaryResponse>("dashboard/summary/"),
  })
}

export type { DashboardSummary }

export { useDashboardSummary, useDashboardSummaryResponse }
