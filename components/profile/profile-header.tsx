"use client"

import type React from "react"
import { useRef, useState } from "react"
import { Camera } from "lucide-react"
import { uploadProfilePicture } from "@/services/auth.service"
import { useAuth } from "@/context/auth-context"

interface ProfileHeaderProps {
  profile: {
    username: string
    displayName: string
    bio: string
    avatar: string
    postsCount: number
    likesCount: number
    role?: "creator" | "consumer"
  }
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  const { refreshUser } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError("")
    try {
      await uploadProfilePicture(file)
      await refreshUser()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload profile picture"
      setError(msg)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="border-b border-border p-6 md:p-8">
      <div className="flex flex-col md:flex-row gap-6 md:gap-8">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <img
            src={profile.avatar || "/placeholder.svg"}
            alt={profile.username}
            className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-primary"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-2 right-2 flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold shadow-md hover:bg-primary/90 transition"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">Update photo</span>
            <span className="sm:hidden">Edit</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{profile.username}</h1>
            {profile.role && (
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  profile.role === "creator"
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-secondary text-foreground border border-border"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {profile.role === "creator" ? "Creator" : "Consumer"}
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6 md:gap-8 mb-6 py-4 border-b border-border">
            <div>
              <p className="font-bold text-lg text-foreground">{profile.postsCount}</p>
              <p className="text-sm text-muted-foreground">Posts</p>
            </div>
            <div>
              <p className="font-bold text-lg text-foreground">{profile.likesCount}</p>
              <p className="text-sm text-muted-foreground">Likes</p>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <p className="font-semibold text-foreground text-lg">{profile.displayName}</p>
            <p className="text-foreground/80">{profile.bio}</p>
            {uploading && <p className="text-xs text-muted-foreground">Uploading photo...</p>}
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
