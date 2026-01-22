"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { PostCard } from "@/components/feed/post-card"
import { PostDetailModal } from "@/components/feed/post-detail-modal"

interface Post {
  id: string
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

interface MasonryGridProps {
  posts: Post[]
}

export function MasonryGrid({ posts }: MasonryGridProps) {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const navigate = useNavigate()

  return (
    <>
      {/* Pinterest-style masonry grid */}
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
        {posts.map((post) => (
          <div key={post.id} onClick={() => setSelectedPost(post)} className="break-inside-avoid cursor-pointer">
            <PostCard
              post={post}
              onTagClick={(tag) => {
                navigate(`/search?q=${encodeURIComponent(tag)}`)
              }}
            />
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedPost && <PostDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />}
    </>
  )
}
