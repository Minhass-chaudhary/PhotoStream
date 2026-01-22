"use client"

import { apiRequest } from "@/services/http-client"
import type { RatingResponse, RatingStats } from "@/types/api"

export async function ratePhoto(photoId: string, rating: number): Promise<RatingResponse> {
  return apiRequest<RatingResponse>(`/api/photos/${photoId}/ratings`, {
    method: "POST",
    body: JSON.stringify({ rating }),
  })
}

export async function getPhotoRatings(photoId: string): Promise<RatingStats> {
  return apiRequest<RatingStats>(`/api/photos/${photoId}/ratings`, { method: "GET" })
}
