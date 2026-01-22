"use client"

import { apiRequest } from "@/services/http-client"
import type {
  PhotoListResponse,
  PhotoResponse,
  PhotoUpdatePayload,
  PhotoUploadPayload,
} from "@/types/api"

export async function getAllPhotos(params?: {
  page?: number
  page_size?: number
  search?: string | null
  location?: string | null
}): Promise<PhotoListResponse> {
  const query = new URLSearchParams()
  if (params?.page) query.append("page", String(params.page))
  if (params?.page_size) query.append("page_size", String(params.page_size))
  if (params?.search) query.append("search", params.search)
  if (params?.location) query.append("location", params.location)

  const queryString = query.toString()
  return apiRequest<PhotoListResponse>(`/api/photos${queryString ? `?${queryString}` : ""}`, {
    method: "GET",
  })
}

export async function searchPhotos(params?: {
  q?: string | null
  location?: string | null
  page?: number
  page_size?: number
}): Promise<PhotoListResponse> {
  const query = new URLSearchParams()
  if (params?.q) query.append("q", params.q)
  if (params?.location) query.append("location", params.location)
  if (params?.page) query.append("page", String(params.page))
  if (params?.page_size) query.append("page_size", String(params.page_size))

  const queryString = query.toString()
  return apiRequest<PhotoListResponse>(`/api/photos/search${queryString ? `?${queryString}` : ""}`, {
    method: "GET",
  })
}

export async function getPhoto(photoId: string): Promise<PhotoResponse> {
  return apiRequest<PhotoResponse>(`/api/photos/${photoId}`, { method: "GET" })
}

export async function getMyPhotos(): Promise<PhotoResponse[]> {
  return apiRequest<PhotoResponse[]>("/api/creator/photos", { method: "GET" })
}

export async function uploadPhoto(payload: PhotoUploadPayload): Promise<PhotoResponse> {
  const formData = new FormData()
  formData.append("file", payload.file)
  formData.append("title", payload.title)
  if (payload.caption) formData.append("caption", payload.caption)
  if (payload.location) formData.append("location", payload.location)
  if (payload.people_present?.length) {
    formData.append("people_present", JSON.stringify(payload.people_present))
  }

  return apiRequest<PhotoResponse>("/api/creator/photos", {
    method: "POST",
    body: formData,
    isFormData: true,
  })
}

export async function updatePhoto(photoId: string, payload: PhotoUpdatePayload): Promise<PhotoResponse> {
  return apiRequest<PhotoResponse>(`/api/creator/photos/${photoId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function deletePhoto(photoId: string): Promise<void> {
  await apiRequest<void>(`/api/creator/photos/${photoId}`, { method: "DELETE" })
}
