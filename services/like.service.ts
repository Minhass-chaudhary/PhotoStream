"use client"

import { apiRequest } from "@/services/http-client"
import type { LikeResponse, PhotoLikeStats } from "@/types/api"

export async function toggleLike(photoId: string): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(`/api/photos/${photoId}/likes`, { method: "POST" })
}

export async function getPhotoLikes(photoId: string): Promise<PhotoLikeStats> {
  return apiRequest<PhotoLikeStats>(`/api/photos/${photoId}/likes`, { method: "GET" })
}
