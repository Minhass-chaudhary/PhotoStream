"use client"

import { apiRequest } from "@/services/http-client"
import type { CommentListResponse, CommentResponse } from "@/types/api"

export async function getPhotoComments(photoId: string): Promise<CommentListResponse> {
  return apiRequest<CommentListResponse>(`/api/photos/${photoId}/comments`, { method: "GET" })
}

export async function addComment(photoId: string, content: string): Promise<CommentResponse> {
  return apiRequest<CommentResponse>(`/api/photos/${photoId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  })
}
