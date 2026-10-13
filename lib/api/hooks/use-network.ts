"use client"

import { useQuery } from "@tanstack/react-query"
import { apiFetch } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { NetworkBalance, NetworkInfo } from "@/lib/api/schemas"

function useNetworkBalance(address: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.networkBalance(address),
    queryFn: () => apiFetch<NetworkBalance>("network/balance/", { query: { address }, auth: false }),
    enabled: enabled && address.length > 0,
  })
}

function useNetworkInfo() {
  return useQuery({
    queryKey: queryKeys.networkInfo,
    queryFn: () => apiFetch<NetworkInfo>("network/info/", { auth: false }),
    staleTime: Infinity,
  })
}

export { useNetworkBalance, useNetworkInfo }
