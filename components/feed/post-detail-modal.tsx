"use client"

import { useEffect, useRef, useState } from "react"
import { X, Heart, MessageCircle, MapPin, Edit2, Trash } from "lucide-react"
import { CommentSection } from "@/components/feed/comment-section"
import { RatingSection } from "@/components/feed/rating-section"
import { usePhotos } from "@/context/photo-context"
import { useAuth } from "@/context/auth-context"
import { toggleLike, getPhotoLikes } from "@/services/like.service"
import type { CommentSectionHandle } from "@/components/feed/comment-section"

interface PostDetailModalProps {
  post: {
    id: string
    creatorId?: string
    creator: { username: string; avatar: string }
    title: string
    location: string
    image: string
    caption: string
    rating: number
    totalRatings: number
    likes?: number
    userHasLiked?: boolean
    commentsCount: number
    tags?: string[]
  }
  onClose: () => void
  onUpdated?: (postId: string) => void
  onDeleted?: (postId: string) => void
}

export function PostDetailModal({ post, onClose, onUpdated, onDeleted }: PostDetailModalProps) {
  const [liked, setLiked] = useState(post.userHasLiked || false)
  const [likesCount, setLikesCount] = useState(post.likes || 0)
  const { update, remove, fetchOne, mutateLikes } = usePhotos()
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [photoData, setPhotoData] = useState(post)
  const commentRef = useRef<CommentSectionHandle>(null)

  useEffect(() => {
    const sync = async () => {
      const latest = await fetchOne(post.id)
      if (latest) {
        setPhotoData(latest)
        setLikesCount(latest.likes || 0)
      }
      try {
        const stats = await getPhotoLikes(post.id)
        setLikesCount(stats.total_likes)
        setLiked(stats.user_has_liked)
      } catch {
        // ignore likes fetch failures
      }
    }
    sync()
  }, [post.id, fetchOne])

  const isOwner = user?._id && post.creatorId ? user._id === post.creatorId : false
  const canEdit = user?.role === "creator" && isOwner

  const handleSave = async () => {
    setSaving(true)
    setError("")
    try {
      const updated = await update(photoData.id, {
        title: photoData.title,
        caption: photoData.caption,
        location: photoData.location,
      })
      setPhotoData(updated)
      setIsEditing(false)
      onUpdated?.(photoData.id)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update photo"
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    setError("")
    try {
      await remove(photoData.id)
      onClose()
      onDeleted?.(photoData.id)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete photo"
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleLike = async () => {
    try {
      const res = await toggleLike(photoData.id)
      setLiked(res.liked)
      const stats = await getPhotoLikes(photoData.id)
      setLikesCount(stats.total_likes)
      mutateLikes(photoData.id, stats.total_likes, stats.user_has_liked)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to toggle like"
      setError(message)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-card rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image Section */}
        <div className="md:w-3/5 bg-secondary flex items-center justify-center">
          <img src={photoData.image || "/placeholder.svg"} alt={photoData.title} className="w-full h-full object-contain" />
        </div>

        {/* Details Section */}
        <div className="md:w-2/5 flex flex-col overflow-hidden">
          {/* Header with Close */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <img
                src={photoData.creator.avatar || "/placeholder.svg"}
                alt={photoData.creator.username}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-semibold text-foreground">{photoData.creator.username}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {photoData.location}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-secondary rounded-full transition">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
            {/* Title */}
            <div>
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={photoData.title}
                    onChange={(e) => setPhotoData({ ...photoData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground"
                  />
                  <textarea
                    value={photoData.caption}
                    onChange={(e) => setPhotoData({ ...photoData, caption: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground"
                    rows={3}
                  />
                  <input
                    type="text"
                    value={photoData.location}
                    onChange={(e) => setPhotoData({ ...photoData, location: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground"
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-foreground mb-2">{photoData.title}</h2>
                  <p className="text-foreground/80">{photoData.caption}</p>
                </>
              )}
            </div>

            {/* Rating Section */}
            <RatingSection photoId={photoData.id} rating={photoData.rating} totalRatings={photoData.totalRatings} />

            {/* Comments Section */}
            <CommentSection ref={commentRef} postId={photoData.id} />

            {photoData.tags && photoData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photoData.tags.slice(0, 6).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 rounded-full bg-secondary text-foreground border border-border"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions Footer */}
          <div className="p-4 border-t border-border space-y-3">
            {error && <div className="text-sm text-destructive">{error}</div>}

            <div className="flex gap-3 flex-wrap items-center">
              <button
                onClick={handleToggleLike}
                className={`flex items-center gap-2 px-3 py-2 rounded-full transition ${
                  liked ? "bg-red-500/20 text-red-500" : "bg-secondary text-foreground hover:bg-secondary/80"
                }`}
                aria-label="Like"
              >
                <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
                <span className="text-xs font-semibold">{likesCount}</span>
              </button>
            {canEdit && (
              <>
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition disabled:opacity-50"
                        aria-label="Save"
                      >
                        <Heart className="w-4 h-4" />
                        <span className="text-xs">{saving ? "Saving" : "Save"}</span>
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="p-2 rounded-full border border-border text-foreground hover:bg-secondary transition"
                        aria-label="Cancel edit"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 rounded-full border border-border text-foreground hover:bg-secondary transition"
                      aria-label="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={handleDelete}
                    disabled={saving}
                    className="p-2 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 transition disabled:opacity-50"
                    aria-label="Delete"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
