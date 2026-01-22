"use client"

import { useEffect, useState } from "react"
import { discoverServer, listRegions, ping } from "@/services/discovery.service"

interface Region {
  name: string
  status: string
  url?: string
}

export function DiscoveryPanel() {
  const [nearest, setNearest] = useState<{ server: string; region: string; client_ip: string } | null>(null)
  const [regions, setRegions] = useState<Region[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [latency, setLatency] = useState<string>("")

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError("")
      try {
        const [nearestRes, regionsRes] = await Promise.all([discoverServer(), listRegions()])

        setNearest({
          server: (nearestRes as any).server,
          region: (nearestRes as any).region,
          client_ip: (nearestRes as any).client_ip,
        })

        const regionList: Region[] = []
        Object.entries(regionsRes || {}).forEach(([name, value]) => {
          if (typeof value === "object" && value) {
            regionList.push({
              name,
              status: (value as any).status || "unknown",
              url: (value as any).server,
            })
          }
        })
        setRegions(regionList)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load discovery info"
        setError(message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handlePing = async () => {
    setLatency("Testing...")
    const start = performance.now()
    try {
      await ping()
      const end = performance.now()
      setLatency(`${Math.round(end - start)} ms`)
    } catch {
      setLatency("Ping failed")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Region & Latency</h3>
        {loading && <span className="text-xs text-muted-foreground">Loading...</span>}
      </div>
      {error && <div className="text-sm text-destructive">{error}</div>}

      {nearest && (
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Recommended server</p>
          <p className="font-semibold text-foreground">{nearest.server}</p>
          <p className="text-xs text-muted-foreground">Region: {nearest.region} - Your IP: {nearest.client_ip}</p>
        </div>
      )}

      {regions.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm font-semibold text-foreground mb-3">Available regions</p>
          <div className="space-y-2">
            {regions.map((region) => (
              <div
                key={region.name}
                className="flex items-center justify-between rounded border border-border px-3 py-2"
              >
                <div>
                  <p className="font-medium text-foreground capitalize">{region.name}</p>
                  {region.url && <p className="text-xs text-muted-foreground">{region.url}</p>}
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    region.status === "healthy"
                      ? "bg-green-500/10 text-green-600"
                      : "bg-yellow-500/10 text-yellow-600"
                  }`}
                >
                  {region.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
        <div>
          <p className="font-semibold text-foreground">Latency check</p>
          <p className="text-sm text-muted-foreground">
            {latency ? `Latest: ${latency}` : "Run a quick ping to the API"}
          </p>
        </div>
        <button
          onClick={handlePing}
          className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-foreground transition"
        >
          Ping
        </button>
      </div>
    </div>
  )
}
