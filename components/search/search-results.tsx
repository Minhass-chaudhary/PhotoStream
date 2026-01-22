"use client"

import { useState } from "react"
import { Calendar, Heart, Star, Users } from "lucide-react"
import { useNavigate } from "react-router-dom"

export type PostResult = {
  id: string
  title: string
  image: string
  creator: string
  creatorId?: string
  likes: number
  rating?: number
  totalRatings?: number
  uploadDate?: string
  caption?: string
  location?: string
  commentsCount?: number
  userHasLiked?: boolean
  tags?: string[]
}
export type UserResult = {
  id: string
  username: string
  displayName: string
  avatar: string
  followers: number
  posts: number
}

interface SearchResultsProps {
  results: Array<PostResult | UserResult>
  type: "posts" | "users"
  onOpenPost?: (post: PostResult) => void
  onTagClick?: (tag: string) => void
}

export function SearchResults({ results, type, onOpenPost, onTagClick }: SearchResultsProps) {
  const [_followingMap] = useState<Record<string, boolean>>({})
  const navigate = useNavigate()

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No results found. Try a different search.</p>
      </div>
    )
  }

  if (type === "posts") {
    const posts = results as Array<PostResult>
    return (
      <div className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={() => onOpenPost?.(post)}
            className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition cursor-pointer flex gap-4 shadow-sm"
          >
            <img src={post.image || "/placeholder.svg"} alt={post.title} className="w-24 h-24 object-cover rounded" />
            <div className="flex-1">
              <h3 className="font-bold text-foreground mb-1">{post.title}</h3>
              <p className="text-sm text-muted-foreground mb-2">By @{post.creator}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-4 h-4" /> {post.likes ?? 0} likes
                </span>
                {post.rating !== undefined && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-4 h-4" /> {post.rating.toFixed(1)} rating
                  </span>
                )}
                {post.uploadDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> {new Date(post.uploadDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {post.tags.slice(0, 6).map((tag) => (
                  <button
                    key={tag}
                    title={`#${tag}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onTagClick) {
                        onTagClick(tag)
                      } else {
                        navigate(`/search?q=${encodeURIComponent(tag)}`)
                      }
                    }}
                    className="inline-flex items-center justify-center min-w-[92px] max-w-[140px] h-9 px-3 rounded-full bg-secondary text-foreground hover:bg-secondary/80 transition border border-border text-xs font-semibold whitespace-nowrap overflow-hidden text-ellipsis"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onOpenPost?.(post)
              }}
              className="text-primary hover:text-primary/80 transition font-semibold mt-2"
            >
              Open
            </button>
          </div>
        ))}
      </div>
    )
  }

  const users = results as UserResult[]
  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div
          key={user.id}
          className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-4">
            <img src={user.avatar || "/placeholder.svg"} alt={user.username} className="w-16 h-16 rounded-full" />
            <div>
              <h3 className="font-bold text-foreground">{user.displayName}</h3>
              <p className="text-sm text-muted-foreground">@{user.username}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> {user.posts} posts
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
