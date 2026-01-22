"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { PostDetailModal } from "@/components/feed/post-detail-modal"
import { usePhotos } from "@/context/photo-context"
import { useAuth } from "@/context/auth-context"
import type { FeedPost } from "@/types/api"

interface ProfileGridPost {
  id: string
  image: string
  title: string
  likes: number
  location?: string
  caption?: string
  tags?: string[]
  rating?: number
  totalRatings?: number
  creatorId?: string
  creator?: { username: string; avatar: string }
  commentsCount?: number
  userHasLiked?: boolean
}

interface ProfileGridProps {
  posts: ProfileGridPost[]
  onChanged?: () => void
}

export function ProfileGrid({ posts, onChanged }: ProfileGridProps) {
  const { fetchOne } = usePhotos()
  const { user } = useAuth()
  const [selectedPost, setSelectedPost] = useState<ProfileGridPost | FeedPost | null>(null)
  const [loadingPostId, setLoadingPostId] = useState<string | null>(null)

  const mapToDetail = (post: ProfileGridPost | FeedPost) => ({
    id: post.id,
    creatorId: post.creatorId,
    creator: post.creator || {
      username: user?.username || "You",
      avatar:
        user?.profile_picture_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.username || "you")}`,
    },
    title: post.title,
    location: post.location || "Unknown",
    image: post.image,
    caption: post.caption || "",
    rating: post.rating ?? 0,
    totalRatings: post.totalRatings ?? 0,
    likes: post.likes ?? 0,
    userHasLiked: post.userHasLiked,
    commentsCount: post.commentsCount ?? 0,
    tags: post.tags || [],
  })

  const handleOpen = async (post: ProfileGridPost) => {
    setLoadingPostId(post.id)
    try {
      const full = await fetchOne(post.id)
      if (full) {
        setSelectedPost(full)
      } else {
        setSelectedPost(mapToDetail(post))
      }
    } catch {
      setSelectedPost(mapToDetail(post))
    } finally {
      setLoadingPostId(null)
    }
  }

  if (posts.length === 0) {
    return (
      <div className="text-center text-muted-foreground border border-dashed border-border rounded-xl p-8 mx-4">
        No posts yet.
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1 p-4">
        {posts.map((post) => (
          <button
            key={post.id}
            onClick={() => handleOpen(post)}
            className="aspect-square bg-surface-light rounded overflow-hidden group relative"
          >
            <img
              src={post.image || "/placeholder.svg"}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-110 transition"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center">
              <div className="text-white opacity-0 group-hover:opacity-100 transition text-center">
                <div className="flex items-center justify-center gap-1 text-lg mb-1">
                  <Heart className="w-4 h-4" /> <span>{post.likes}</span>
                </div>
                <div className="font-semibold text-sm line-clamp-1 px-2">{post.title}</div>
              </div>
            </div>
            {loadingPostId === post.id && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs">Loading...</div>
            )}
          </button>
        ))}
      </div>

      {selectedPost && (
        <PostDetailModal
          post={mapToDetail(selectedPost)}
          onClose={() => setSelectedPost(null)}
          onUpdated={() => {
            onChanged?.()
            setSelectedPost(null)
          }}
          onDeleted={() => {
            onChanged?.()
            setSelectedPost(null)
          }}
        />
      )}
    </>
  )
}
