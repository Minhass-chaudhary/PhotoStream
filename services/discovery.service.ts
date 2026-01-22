"use client"

import { apiRequest } from "@/services/http-client"

export async function discoverServer() {
  return apiRequest<{ server: string; region: string; client_ip: string; detected_location: Record<string, string> }>(
    "/api/discover",
    { method: "GET" }
  )
}

export async function listRegions() {
  return apiRequest<Record<string, unknown>>("/api/regions", { method: "GET" })
}

export async function ping() {
  return apiRequest<Record<string, unknown>>("/api/ping", { method: "GET" })
}
