"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Heart, MapPin, MessageCircle, Star } from "lucide-react"
import { Sidebar } from "@/components/feed/sidebar"
import { Header } from "@/components/feed/header"
import { UploadDrawer } from "@/components/feed/upload-drawer"
import { SEO } from "@/components/seo/seo"
import { useAuth } from "@/context/auth-context"
import { usePhotos } from "@/context/photo-context"
import { CommentSection } from "@/components/feed/comment-section"
import { RatingSection } from "@/components/feed/rating-section"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toggleLike, getPhotoLikes } from "@/services/like.service"

export function FeedLayout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showUpload, setShowUpload] = useState(false)
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null)
  const [ratingTarget, setRatingTarget] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { user } = useAuth()
  const { posts, loading, loadingMore, hasMore, currentPage, refresh, loadMore, mutateLikes } = usePhotos()
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const isCreator = user?.role === "creator"

  const initialPage = useMemo(() => {
    const pageParam = Number(searchParams.get("page"))
    return Number.isFinite(pageParam) && pageParam > 1 ? Math.floor(pageParam) : 1
  }, [searchParams])

  useEffect(() => {
    const alreadyLoadedTarget = posts.length > 0 && currentPage >= initialPage
    if (loading || loadingMore || alreadyLoadedTarget) return
    refresh(initialPage)
  }, [initialPage, refresh, currentPage, posts.length, loading, loadingMore])

  useEffect(() => {
    if (currentPage <= 0) return
    const pageParam = searchParams.get("page")
    if (!pageParam) return

    const next = new URLSearchParams(searchParams)
    next.delete("page")
    setSearchParams(next, { replace: true })
  }, [currentPage, searchParams, setSearchParams])

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadMore()
          }
        })
      },
      { rootMargin: "400px 0px 400px 0px" }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [loadMore, posts.length])

  const filteredPosts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return posts
    return posts.filter((post) => {
      const haystacks = [post.title, post.tags?.join(" "), post.creator.username, post.location]
      return haystacks.some((value) => value?.toLowerCase().includes(query))
    })
  }, [posts, searchTerm])

  const handleToggleLike = async (photoId: string) => {
    try {
      await toggleLike(photoId)
      const stats = await getPhotoLikes(photoId)
      mutateLikes(photoId, stats.total_likes, stats.user_has_liked)
    } catch (error) {
      console.error("Failed to toggle like", error)
    }
  }

  const activeRatingPost = ratingTarget ? posts.find((p) => p.id === ratingTarget) : null

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title="Feed" description="Browse the latest photos from creators you follow." />
      <Header
        isCreator={isCreator}
        onCreateClick={() => isCreator && setShowUpload(true)}
        onSearchChange={setSearchTerm}
        searchValue={searchTerm}
        searchPlaceholder="Search titles, tags, creators, locations"
      />

      <div className="flex pt-16 pb-20 md:pb-0">
        <Sidebar onCreateClick={() => isCreator && setShowUpload(true)} isCreator={isCreator} />

        <main className="flex-1 md:ml-64 pb-20 md:pb-0">
          <div className="snap-y snap-mandatory space-y-10 pb-16 px-2 md:px-4 lg:px-6">
            {loading ? (
              <div className="text-center text-muted-foreground pt-12">Loading photos...</div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center text-muted-foreground pt-12">
                {searchTerm ? "No posts match that search." : "No posts yet. Start uploading to see your feed."}
              </div>
            ) : (
              filteredPosts.map((post) => {
                const showComments = openCommentsFor === post.id
                return (
                  <section key={post.id} className="snap-start flex justify-center min-h-[calc(100vh-96px)] px-2">
                    <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-6 items-center lg:items-start mx-auto">
                      <div className="flex-1 flex justify-center">
                        <div className="w-full max-w-[520px] flex flex-col items-center gap-4">
                          <header className="flex items-center gap-3 px-4 py-3 w-full">
                            <img
                              src={post.creator.avatar}
                              alt={post.creator.username}
                              className="w-11 h-11 rounded-full ring-2 ring-white/10"
                            />
                            <div className="flex flex-col">
                              <span className="font-semibold text-foreground">{post.creator.username}</span>
                              <span className="text-xs text-foreground/60 flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {post.location || "Unknown"}
                              </span>
                            </div>
                          </header>

                          <div className="flex-1 flex items-center justify-center w-full">
                            <div className="w-full max-w-[440px] aspect-[9/16] max-h-[78vh] rounded-xl overflow-hidden bg-black shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]">
                              <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 px-4 py-4 w-full">
                            <button
                              onClick={() => handleToggleLike(post.id)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm transition ${
                                post.userHasLiked
                                  ? "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                                  : "bg-white/5 text-foreground hover:bg-white/10"
                              }`}
                              aria-label="Like"
                            >
                              <Heart className={`w-4 h-4 ${post.userHasLiked ? "fill-current" : ""}`} />
                              <span>{post.likes ?? 0}</span>
                            </button>

                            <button
                              onClick={() => setOpenCommentsFor(showComments ? null : post.id)}
                              className="flex items-center gap-2 px-3 py-2 rounded-full text-sm bg-white/5 text-foreground hover:bg-white/10 transition"
                              aria-label="Toggle comments"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>{post.commentsCount}</span>
                            </button>

                            <button
                              onClick={() => setRatingTarget(post.id)}
                              className="flex items-center gap-2 px-3 py-2 rounded-full text-sm bg-white/5 text-foreground hover:bg-white/10 transition"
                              aria-label="Rate post"
                            >
                              <Star className="w-4 h-4 text-amber-300" />
                              <span>{post.rating?.toFixed(1) ?? "0.0"}</span>
                              <span className="text-xs text-foreground/70">({post.totalRatings})</span>
                            </button>

                            <h3 className="text-sm font-semibold text-foreground truncate">{post.title}</h3>
                          </div>

                          <div className="px-4 pb-6 w-full space-y-2">
                            <p className="text-sm text-foreground/80">{post.caption || "No caption"}</p>
                            <div className="flex flex-wrap gap-2">
                              {post.tags?.slice(0, 6).map((tag) => (
                                <span key={tag} className="text-[11px] px-2 py-1 rounded-full bg-white/5 text-foreground">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {showComments && (
                        <div className="hidden lg:flex w-[360px] rounded-3xl bg-black/90 backdrop-blur-md shadow-[0_25px_80px_-35px_rgba(0,0,0,0.9)] flex-col overflow-visible">
                          <div className="flex items-center justify-between px-4 py-3">
                            <p className="font-semibold text-white">Comments</p>
                            <button
                              onClick={() => setOpenCommentsFor(null)}
                              className="text-xs text-white/70 px-3 py-1 rounded-full bg-white/10 lg:hidden"
                            >
                              Close
                            </button>
                          </div>
                          <div className="flex-1 p-4 scrollbar-hide">
                            <CommentSection postId={post.id} />
                          </div>
                        </div>
                      )}

                      {showComments && (
                        <div className="lg:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center px-3">
                          <div className="w-full max-w-md rounded-2xl bg-black text-white border border-white/10 shadow-[0_25px_80px_-35px_rgba(0,0,0,0.9)] flex flex-col max-h-[90vh]">
                            <div className="flex items-center justify-between px-4 py-3">
                              <p className="font-semibold">Comments</p>
                              <button
                                onClick={() => setOpenCommentsFor(null)}
                                className="text-xs text-white/70 px-3 py-1 rounded-full bg-white/10"
                              >
                                Close
                              </button>
                            </div>
                            <div className="flex-1 p-4 overflow-y-auto scrollbar-hide">
                              <CommentSection postId={post.id} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                )
              })
            )}

            <div ref={loadMoreRef} className="h-8" />
            {loadingMore && <div className="text-center text-muted-foreground py-4">Loading more photos...</div>}
            {!hasMore && posts.length > 0 && (
              <div className="text-center text-muted-foreground py-4">You are all caught up.</div>
            )}
          </div>
        </main>
      </div>

      {ratingTarget && (
        <Dialog open={!!ratingTarget} onOpenChange={(open) => !open && setRatingTarget(null)}>
          <DialogContent className="bg-black text-white border border-white/10 max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-300" /> Rate this post
              </DialogTitle>
            </DialogHeader>
            {activeRatingPost && (
              <RatingSection
                photoId={activeRatingPost.id}
                rating={activeRatingPost.rating ?? 0}
                totalRatings={activeRatingPost.totalRatings ?? 0}
              />
            )}
          </DialogContent>
        </Dialog>
      )}

      {showUpload && isCreator && (
        <UploadDrawer onClose={() => setShowUpload(false)} onUploadSuccess={() => setShowUpload(false)} />
      )}
    </div>
  )
}
