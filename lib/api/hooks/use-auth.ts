"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiFetch, clearAuthToken, setAuthToken } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type {
  AuthTokenResponse,
  BusinessProfile,
  ChallengeRequest,
  ChallengeResponse,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  WalletVerifyRequest,
} from "@/lib/api/schemas"

/** inferred: ReDoc shows a flat `BusinessProfile`, but the live backend wraps it as `{ success, profile }`. */
interface ProfileResponse {
  success: boolean
  profile: BusinessProfile
}

function useRequestChallenge() {
  return useMutation({
    mutationFn: (payload: ChallengeRequest) =>
      apiFetch<ChallengeResponse>("auth/challenge/", { method: "POST", body: payload, auth: false }),
  })
}

function useWalletVerify() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: WalletVerifyRequest) =>
      apiFetch<AuthTokenResponse>("auth/wallet-verify/", { method: "POST", body: payload, auth: false }),
    onSuccess: (data) => {
      setAuthToken(data.token)
      queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    },
  })
}

function useRegister() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RegisterRequest) =>
      apiFetch<AuthTokenResponse>("auth/register/", { method: "POST", body: payload, auth: false }),
    onSuccess: (data) => {
      setAuthToken(data.token)
      queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    },
  })
}

function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: LoginRequest) =>
      apiFetch<AuthTokenResponse>("auth/login/", { method: "POST", body: payload, auth: false }),
    onSuccess: (data) => {
      setAuthToken(data.token)
      queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    },
  })
}

function useProfile(enabled = true) {
  return useQuery({
    queryKey: queryKeys.profile,
    // the endpoint wraps the profile fields as `{ success, profile }`
    queryFn: () => apiFetch<ProfileResponse>("auth/profile/").then((response) => response.profile),
    enabled,
  })
}

function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) =>
      apiFetch<ProfileResponse>("auth/profile/", { method: "PATCH", body: payload }).then(
        (response) => response.profile
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profile, data)
    },
  })
}

function useLogout() {
  const queryClient = useQueryClient()
  return () => {
    clearAuthToken()
    queryClient.removeQueries({ queryKey: queryKeys.profile })
  }
}

export { useRequestChallenge, useWalletVerify, useRegister, useLogin, useProfile, useUpdateProfile, useLogout }
