"use client"

import { forwardRef, useEffect, useImperativeHandle, useState } from "react"
import { SendHorizontal } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { usePhotos } from "@/context/photo-context"
import { addComment, getPhotoComments } from "@/services/comment.service"
import { listProfilePictures } from "@/services/auth.service"
import { ApiError } from "@/services/http-client"

interface CommentSectionProps {
  postId: string
}

export interface CommentSectionHandle {
  submit: () => void
}

export const CommentSection = forwardRef<CommentSectionHandle, CommentSectionProps>(function CommentSection(
  { postId },
  ref
) {
  const { user } = useAuth()
  const { mutateComments } = usePhotos()
  const [comments, setComments] = useState<
    {
      id: string
      author: string
      avatar: string
      text: string
      timestamp: string
    }[]
  >([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [newComment, setNewComment] = useState("")
  const [avatarLookup, setAvatarLookup] = useState<Record<string, string>>({})

  const fallbackAvatar = (name?: string) =>
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name || "commenter")}`

  useEffect(() => {
    let isActive = true
    const loadComments = async () => {
      setLoading(true)
      setError("")
      try {
        const [data, avatarResponse] = await Promise.all([
          getPhotoComments(postId),
          listProfilePictures({ with_pictures_only: true, page_size: 100 }).catch(() => null),
        ])

        const lookup: Record<string, string> = {}
        if (avatarResponse?.users?.length) {
          avatarResponse.users.forEach((u) => {
            if (u.profile_picture_url) {
              lookup[u.username] = u.profile_picture_url
              lookup[u._id] = u.profile_picture_url
            }
          })
        }

        if (!isActive) return
        setAvatarLookup(lookup)
        const mapped = data.comments.map((comment) => ({
          id: comment._id,
          author: comment.username,
          avatar:
            comment.profile_picture_url ||
            lookup[comment.user_id] ||
            lookup[comment.username] ||
            fallbackAvatar(comment.username),
          text: comment.content,
          timestamp: new Date(comment.created_at).toLocaleString(),
        }))
        setComments(mapped)
        mutateComments(postId, data.total)
      } catch (err) {
        const message =
          err instanceof ApiError && err.status === 403
            ? "Comments are restricted by the API to consumers."
            : err instanceof Error
              ? err.message
              : "Failed to load comments"
        setError(message)
      } finally {
        if (isActive) setLoading(false)
      }
    }

    loadComments()

    return () => {
      isActive = false
    }
  }, [postId, mutateComments])

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    setSubmitting(true)
    setError("")

    try {
      const created = await addComment(postId, newComment)
      const avatar =
        created.profile_picture_url ||
        user?.profile_picture_url ||
        avatarLookup[created.user_id] ||
        avatarLookup[created.username] ||
        fallbackAvatar(created.username)

      if (user?.profile_picture_url && user._id) {
        setAvatarLookup((prev) => ({
          ...prev,
          [user._id]: user.profile_picture_url as string,
          [user.username]: user.profile_picture_url as string,
        }))
      }

      setComments((prev) => {
        const updated = [
          {
            id: created._id,
            author: created.username,
            avatar,
            text: created.content,
            timestamp: new Date(created.created_at).toLocaleString(),
          },
          ...prev,
        ]
        mutateComments(postId, prev.length + 1)
        return updated
      })
      setNewComment("")
    } catch (err) {
      const message =
        err instanceof ApiError && err.status === 403
          ? "Comments are restricted by the API to consumers."
          : err instanceof Error
            ? err.message
            : "Failed to post comment"
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  useImperativeHandle(ref, () => ({
    submit: handleAddComment,
  }))

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-foreground">Comments ({comments.length})</h3>

      {error && <div className="text-sm text-destructive">{error}</div>}
      {loading && <div className="text-sm text-muted-foreground">Loading comments...</div>}

      <div className="space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="space-y-2">
            <div className="flex gap-3">
              <img
                src={comment.avatar || "/placeholder.svg"}
                alt={comment.author}
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
              <div className="flex-1">
                <div className="bg-secondary rounded-lg p-3">
                  <p className="font-semibold text-sm text-foreground">{comment.author}</p>
                  <p className="text-sm text-foreground/80 mt-1">{comment.text}</p>
                </div>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span>{comment.timestamp}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 pt-4 border-t border-border">
        <img
          src={
            user?.profile_picture_url ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.username || "you")}`
          }
          alt="you"
          className="w-8 h-8 rounded-full flex-shrink-0"
        />
        <div className="flex-1 relative">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newComment.trim()) handleAddComment()
            }}
            placeholder="Add a comment..."
            className="w-full pr-11 pl-4 py-2 bg-secondary border border-border rounded-full text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            onClick={handleAddComment}
            disabled={!newComment.trim() || submitting}
            className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-border/60 transition disabled:opacity-50"
            aria-label="Post comment"
            title="Post comment"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
})
