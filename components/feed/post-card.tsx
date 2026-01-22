"use client"

import { useState } from "react"
import { Heart, MessageCircle, Star } from "lucide-react"

interface PostCardProps {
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
    commentsCount: number
    tags?: string[]
  }
  onTagClick?: (tag: string) => void
}

export function PostCard({ post, onTagClick }: PostCardProps) {
  const [liked, setLiked] = useState(post.userHasLiked || false)
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className="bg-card/70 backdrop-blur-md border border-border/60 rounded-2xl overflow-hidden shadow-[0_10px_40px_-25px_rgba(0,0,0,0.8)] hover:shadow-[0_15px_50px_-30px_rgba(0,0,0,0.9)] transition group"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="relative bg-secondary overflow-hidden aspect-auto">
        <img
          src={post.image || "/placeholder.svg"}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />

        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/55 via-black/30 to-transparent flex items-center justify-center gap-4 transition ${
            showActions ? "opacity-100" : "opacity-0"
          }`}
        >
          <button className="bg-white/90 text-black rounded-full p-3 hover:bg-white shadow-lg transition">
            <Heart className="w-6 h-6" fill="currentColor" />
          </button>
        </div>

        <div className="absolute top-3 right-3 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-full px-3 py-1 flex items-center gap-2 text-sm font-semibold shadow-lg">
          <Star className="w-4 h-4" />
          <div className="flex items-baseline gap-1">
         
            <span className="drop-shadow">{post.rating.toFixed(1)}</span>
            <span className="text-[11px] text-primary-foreground/80">({post.totalRatings})</span>
          </div>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="absolute left-3 bottom-3 flex flex-wrap gap-2">
            {post.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                onClick={(e) => {
                  e.stopPropagation()
                  onTagClick?.(tag)
                }}
                className="text-[11px] px-2 py-1 rounded-full bg-black/60 text-white border border-white/30 hover:bg-black/75 transition"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-foreground line-clamp-1 mb-1">{post.title}</h3>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{post.caption}</p>

        <div className="flex items-center gap-2 mb-3">
          <img
            src={post.creator.avatar || "/placeholder.svg"}
            alt={post.creator.username}
            className="w-6 h-6 rounded-full ring-2 ring-primary/40"
          />
          <span className="text-xs text-muted-foreground">{post.creator.username}</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-border/60">
          <button
            onClick={() => setLiked(!liked)}
            className="flex items-center gap-1 hover:text-foreground transition"
            aria-label="Like"
            title="Like"
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`} />
            <span className="text-[11px]">{post.likes ?? 0}</span>
          </button>
          <div className="flex items-center gap-1" title="Comments" aria-label="Comments">
            <MessageCircle className="w-4 h-4" />
            <span className="text-[11px]">{post.commentsCount}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
