"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { useAuth } from "@/context/auth-context"

export function RoleSync() {
  const { refreshUser, user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleSync = async () => {
    setLoading(true)
    setMessage("")
    try {
      const updated = await refreshUser()
      if (updated) {
        setMessage(`Synced. Current role: ${updated.role}`)
      } else {
        setMessage("Could not sync. Please log in again.")
      }
    } catch {
      setMessage("Sync failed. Please log in again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
      <div>
        <p className="font-semibold text-foreground">Role sync</p>
        <p className="text-sm text-muted-foreground">
          Current role: <span className="font-semibold capitalize">{user?.role || "unknown"}</span>
        </p>
        {message && <p className="text-xs text-muted-foreground mt-1">{message}</p>}
      </div>
      <button
        onClick={handleSync}
        disabled={loading}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-foreground transition"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        {loading ? "Syncing..." : "Sync role"}
      </button>
    </div>
  )
}
