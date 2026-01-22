"use client"

import { useEffect, useState } from "react"
import { Star } from "lucide-react"
import { getPhotoRatings, ratePhoto } from "@/services/rating.service"
import { ApiError } from "@/services/http-client"
import { useAuth } from "@/context/auth-context"
import { usePhotos } from "@/context/photo-context"

interface RatingSectionProps {
  photoId: string
  rating: number
  totalRatings: number
}

export function RatingSection({ photoId, rating, totalRatings }: RatingSectionProps) {
  const [userRating, setUserRating] = useState(0)
  const [submittedRating, setSubmittedRating] = useState<number | null>(null)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [currentRating, setCurrentRating] = useState(rating)
  const [currentTotal, setCurrentTotal] = useState(totalRatings)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const { user } = useAuth()
  const { mutateRating } = usePhotos()
  const storageKey = user?._id ? `ps_rating_${user._id}_${photoId}` : null
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!storageKey) return
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      const parsed = Number(stored)
      if (!Number.isNaN(parsed)) {
        setSubmittedRating(parsed)
      }
    }
  }, [storageKey])

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true)
      try {
        const stats = await getPhotoRatings(photoId)
        setCurrentRating(stats.average_rating)
        setCurrentTotal(stats.total_ratings)
        mutateRating(photoId, stats.average_rating, stats.total_ratings)
      } catch (err) {
        const isForbidden = err instanceof ApiError && err.status === 403
        setMessage(isForbidden ? "Ratings are limited to consumers by the API." : "Failed to load rating stats")
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [photoId, mutateRating])

  const submitRating = async (value: number) => {
    if (!value) return
    setUserRating(value)
    setSubmitting(true)
    setMessage("")
    try {
      await ratePhoto(photoId, value)
      const stats = await getPhotoRatings(photoId)
      setCurrentRating(stats.average_rating)
      setCurrentTotal(stats.total_ratings)
      mutateRating(photoId, stats.average_rating, stats.total_ratings)
      setSubmittedRating(value)
      if (storageKey) {
        localStorage.setItem(storageKey, String(value))
      }
      setMessage("Rating saved")
    } catch (err) {
      const isForbidden = err instanceof ApiError && err.status === 403
      const text = isForbidden ? "Ratings are limited to consumers by the API." : err instanceof Error ? err.message : "Failed to submit rating"
      setMessage(text)
    } finally {
      setSubmitting(false)
    }
  }

  const activeRating = hoveredRating || userRating || submittedRating || 0

  return (
    <div className="bg-gradient-to-br from-secondary/90 to-card/80 rounded-xl p-4 border border-border/60 shadow-inner">
      <div className="flex flex-wrap items-center gap-3 justify-between mb-4">
        <h3 className="font-semibold text-foreground">Rating</h3>
        <div className="flex items-center gap-3 ml-auto">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 drop-shadow-sm ${
                    i < Math.floor(currentRating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold text-foreground">{currentRating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({currentTotal})</span>
          </div>
          <div className="text-xs text-muted-foreground whitespace-nowrap px-2 py-1 rounded-full border border-border/70">
            {submittedRating ? `Your rating: ${submittedRating}/5` : "You haven't rated this yet"}
          </div>
        </div>
      </div>

      {/* Rate This Photo */}
      <p className="text-xs text-muted-foreground mb-3">Rate this photo:</p>
      <div className="flex gap-2 mb-3">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            onClick={() => submitRating(value)}
            onMouseEnter={() => setHoveredRating(value)}
            onMouseLeave={() => setHoveredRating(0)}
            className="transition hover:scale-110"
            aria-label={`Rate ${value} stars`}
            disabled={submitting}
          >
            <Star
              className={`w-6 h-6 ${
                activeRating && value <= activeRating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground"
              }`}
            />
          </button>
        ))}
      </div>
      {message && <p className="text-xs text-muted-foreground mt-2">{message}</p>}
    </div>
  )
}
