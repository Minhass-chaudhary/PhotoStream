"use client"

import { PostCard } from "@/components/feed/post-card"

interface Post {
  id: string
  creator: { username: string; avatar: string }
  title: string
  location: string
  image: string
  caption: string
  rating: number
  totalRatings: number
  commentsCount: number
}

interface FeedColumnProps {
  posts: Post[]
}

export function FeedColumn({ posts }: FeedColumnProps) {
  return (
    <main className="flex-1 ml-64 mr-80 overflow-y-auto">
      {/* Story Row */}
      <div className="sticky top-0 bg-surface/80 backdrop-blur border-b border-border p-4">
        <div className="flex space-x-4 overflow-x-auto pb-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col items-center flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent p-1 cursor-pointer hover:opacity-80 transition">
                <div className="w-full h-full rounded-full bg-surface" />
              </div>
              <p className="text-xs text-foreground-muted mt-2">User {i}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Posts */}
      <div className="space-y-6 p-6 max-w-2xl mx-auto">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-foreground-muted">No posts yet. Start following creators!</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </main>
  )
}
