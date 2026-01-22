"use client"

import { useCallback, useEffect, useState } from "react"
import { Sidebar } from "@/components/feed/sidebar"
import { Header } from "@/components/feed/header"
import { ProfileHeader } from "@/components/profile/profile-header"
import { ProfileTabs } from "@/components/profile/profile-tabs"
import { ProfileGrid } from "@/components/profile/profile-grid"
import { useAuth } from "@/context/auth-context"
import { usePhotos } from "@/context/photo-context"
import { getMyPhotos } from "@/services/photo.service"
import { SEO } from "@/components/seo/seo"
import { UploadDrawer } from "@/components/feed/upload-drawer"

type ProfileGridPost = { id: string; image: string; title: string; likes: number }

export function ProfileLayout() {
  const { user } = useAuth()
  const { posts: feedPosts } = usePhotos()
  const isCreator = user?.role === "creator"
  const [activeTab, setActiveTab] = useState<"posts" | "liked">(isCreator ? "posts" : "liked")
  const [postGrid, setPostGrid] = useState<ProfileGridPost[]>([])
  const [totalLikes, setTotalLikes] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    setActiveTab(isCreator ? "posts" : "liked")
  }, [isCreator])

  const loadOwn = useCallback(async () => {
    if (!isCreator) return
    setLoading(true)
    setError("")
    try {
      const photos = await getMyPhotos()
      const likesSum = photos.reduce((sum, photo) => sum + (photo.total_likes ?? 0), 0)
      setPostGrid(
        photos.map((photo) => ({
          id: photo._id,
          image: photo.thumbnail_url || photo.cloudinary_url,
          title: photo.title,
          likes: photo.total_likes ?? 0,
          location: photo.location || "Unknown",
          caption: photo.caption || "",
          tags: photo.ai_insights?.tags || [],
          rating: photo.average_rating || 0,
          totalRatings: photo.total_ratings || 0,
          creatorId: photo.creator_id,
          creator: {
            username: photo.username || photo.creator_id || "creator",
            avatar:
              user?.profile_picture_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                photo.username || photo.creator_id
              )}`,
          },
        }))
      )
      setTotalLikes(likesSum)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load your uploads"
      setError(message)
      setPostGrid([])
      setTotalLikes(0)
    } finally {
      setLoading(false)
    }
  }, [isCreator, user?.profile_picture_url])

  useEffect(() => {
    if (isCreator) {
      loadOwn()
    }
  }, [isCreator, loadOwn])

  useEffect(() => {
    if (isCreator) return
    setLoading(false)
    setError("")
    const liked = feedPosts.filter((post) => post.userHasLiked)
    setPostGrid(
      liked.map((post) => ({
        id: post.id,
        image: post.image,
        title: post.title,
        likes: post.likes ?? post.totalRatings,
        location: post.location,
        caption: post.caption,
        tags: post.tags,
        rating: post.rating,
        totalRatings: post.totalRatings,
        creatorId: post.creatorId,
        creator: post.creator,
        commentsCount: post.commentsCount,
        userHasLiked: post.userHasLiked,
      }))
    )
    setTotalLikes(0)
  }, [isCreator, feedPosts])

  const profile = {
    username: user?.username || "photostreamer",
    displayName: user?.username || "PhotoStream User",
    bio: "Sharing moments that matter.",
    avatar:
      user?.profile_picture_url ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.username || "creator")}`,
    postsCount: postGrid.length,
    likesCount: totalLikes,
    role: user?.role,
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Profile" description="View your PhotoStream profile and uploads." />
      <Header isCreator={isCreator} onCreateClick={() => isCreator && setShowUpload(true)} showSearch={false} />

      <div className="flex flex-col md:flex-row pt-16 pb-20 md:pb-0">
        <Sidebar onCreateClick={() => isCreator && setShowUpload(true)} isCreator={isCreator} />

        <main className="flex-1 md:ml-64 pb-20 md:pb-0">
          <div className="max-w-5xl mx-auto">
          <ProfileHeader profile={profile} />
            <ProfileTabs role={user?.role} activeTab={activeTab} setActiveTab={setActiveTab} />

            {error && <div className="text-destructive text-sm px-4">{error}</div>}
            {loading ? (
              <div className="text-muted-foreground px-4 py-8">Loading your posts...</div>
            ) : (
              <ProfileGrid posts={postGrid} onChanged={isCreator ? loadOwn : undefined} />
            )}
          </div>
        </main>
      </div>
      {showUpload && isCreator && (
        <UploadDrawer onClose={() => setShowUpload(false)} onUploadSuccess={() => setShowUpload(false)} />
      )}
    </div>
  )
}
