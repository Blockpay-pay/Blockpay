"use client"

import { useQuery } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { DashboardSummary } from "@/lib/api/schemas"

function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: () => apiFetch<DashboardSummary>("dashboard/summary/"),
  })
}

export { useDashboardSummary }
