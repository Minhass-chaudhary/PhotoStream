"use client"

import { apiRequest } from "@/services/http-client"
import type { TokenResponse, UserLoginPayload, UserRegisterPayload, UserResponse } from "@/types/api"
import type { ProfilePicturesListResponse } from "@/types/api"

export async function registerConsumer(payload: UserRegisterPayload): Promise<UserResponse> {
  return apiRequest<UserResponse>("/api/auth/register-consumer", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function login(payload: UserLoginPayload): Promise<TokenResponse> {
  return apiRequest<TokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function getCurrentUser(): Promise<UserResponse> {
  return apiRequest<UserResponse>("/api/auth/me", { method: "GET" })
}

export async function upgradeToCreator(): Promise<UserResponse> {
  return apiRequest<UserResponse>("/api/auth/upgrade-to-creator", { method: "POST" })
}

export async function uploadProfilePicture(file: File): Promise<UserResponse> {
  const formData = new FormData()
  formData.append("file", file)
  return apiRequest<UserResponse>("/api/auth/profile-picture", {
    method: "POST",
    body: formData,
    isFormData: true,
  })
}

export async function listProfilePictures(params?: {
  page?: number
  page_size?: number
  with_pictures_only?: boolean
}): Promise<ProfilePicturesListResponse> {
  const query = new URLSearchParams()
  if (params?.page) query.append("page", String(params.page))
  if (params?.page_size) query.append("page_size", String(params.page_size))
  if (params?.with_pictures_only !== undefined) query.append("with_pictures_only", String(params.with_pictures_only))

  const qs = query.toString()
  return apiRequest<ProfilePicturesListResponse>(
    `/api/auth/profile-pictures${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  )
}
