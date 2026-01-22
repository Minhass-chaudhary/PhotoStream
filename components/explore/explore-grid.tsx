"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { PostDetailModal } from "@/components/feed/post-detail-modal"
import { useNavigate } from "react-router-dom"

interface ExploreGridProps {
  posts: Array<{
    id: string
    image: string
    title: string
    creator: string
    creatorId?: string
    likes: number
    category: string
    location?: string
    caption?: string
    tags?: string[]
  }>
}

export function ExploreGrid({ posts }: ExploreGridProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const navigate = useNavigate()

  if (posts.length === 0) {
    return (
      <div className="text-center text-muted-foreground border border-dashed border-border rounded-xl p-8">
        No posts to explore yet. Try a different filter.
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={() => setSelectedPostId(post.id)}
            className="aspect-square bg-surface-light rounded-lg overflow-hidden group cursor-pointer relative"
          >
            <img
              src={post.image || "/placeholder.svg"}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-110 transition"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition flex flex-col justify-end p-4">
              <p className="font-semibold text-white text-sm mb-1 line-clamp-1">{post.title}</p>
              <p className="text-xs text-gray-200 mb-2 line-clamp-1">@{post.creator}</p>
              <div className="flex items-center gap-1 text-sm text-white">
                <Heart className="w-4 h-4" /> {post.likes}
              </div>
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {post.tags.slice(0, 3).map((tag) => (
                    <button
                      key={tag}
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/search?q=${encodeURIComponent(tag)}`)
                      }}
                      className="text-[11px] px-2 py-1 rounded-full bg-white/15 text-white hover:bg-white/25 transition border border-white/30"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedPostId && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPostId(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-6xl w-full">
            {(() => {
              const post = posts.find((p) => p.id === selectedPostId)
              if (!post) return null
              return (
                <PostDetailModal
                  post={{
                    id: post.id,
                  creatorId: post.creatorId,
                  creator: {
                    username: post.creator,
                    avatar: "/placeholder.svg",
                  },
                  title: post.title,
                  location: post.location || "Unknown",
                  image: post.image,
                  caption: post.caption || "",
                  rating: 0,
                  totalRatings: 0,
                  likes: post.likes || 0,
                  commentsCount: 0,
                  tags: post.tags || [],
                }}
                onClose={() => setSelectedPostId(null)}
              />
            )
            })()}
          </div>
        </div>
      )}
    </>
  )
}
