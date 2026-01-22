"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"

import * as photoService from "@/services/photo.service"
import { listProfilePictures } from "@/services/auth.service"
import { getPhotoRatings } from "@/services/rating.service"
import { getPhotoComments } from "@/services/comment.service"
import { getPhotoLikes } from "@/services/like.service"
import type { FeedPost, PhotoResponse, PhotoUpdatePayload, PhotoUploadPayload, UserProfilePicture } from "@/types/api"
import { useAuth } from "@/context/auth-context"

interface PhotoContextValue {
  posts: FeedPost[]
  loading: boolean
  loadingMore: boolean
  hasMore: boolean
  currentPage: number
  refresh: (page?: number) => Promise<void>
  loadMore: () => Promise<void>
  upload: (payload: PhotoUploadPayload) => Promise<FeedPost>
  update: (photoId: string, payload: PhotoUpdatePayload) => Promise<FeedPost>
  remove: (photoId: string) => Promise<void>
  fetchOne: (photoId: string) => Promise<FeedPost | null>
  mutateLikes: (photoId: string, likes: number, userHasLiked?: boolean) => void
  mutateRating: (photoId: string, rating: number, totalRatings: number) => void
  mutateComments: (photoId: string, totalComments: number) => void
}

const PhotoContext = createContext<PhotoContextValue | null>(null)
const FEED_PAGE_SIZE = 20

function mergeAvatarEntries(
  current: Record<string, string>,
  users: Array<Pick<UserProfilePicture, "_id" | "username" | "profile_picture_url">>
) {
  let changed = false
  const next = { ...current }

  users.forEach((u) => {
    if (!u.profile_picture_url) return
    if (next[u.username] !== u.profile_picture_url) {
      next[u.username] = u.profile_picture_url
      changed = true
    }
    if (next[u._id] !== u.profile_picture_url) {
      next[u._id] = u.profile_picture_url
      changed = true
    }
  })

  return changed ? next : current
}

function mapPhotoToFeedPost(photo: PhotoResponse, avatarMap?: Record<string, string>): FeedPost {
  const avatarFromMap = avatarMap?.[photo.creator_id] || avatarMap?.[photo.username]
  const preferredAvatar = photo.profile_picture_url || avatarFromMap
  return {
    id: photo._id,
    creatorId: photo.creator_id,
    creator: {
      username: photo.username || photo.creator_id || "creator",
      avatar:
        preferredAvatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(photo.username || photo.creator_id)}`,
    },
    title: photo.title,
    location: photo.location || "Unknown",
    image: photo.thumbnail_url || photo.cloudinary_url,
    caption: photo.caption || "",
    rating: photo.average_rating || 0,
    totalRatings: photo.total_ratings || 0,
    likes: photo.total_likes || 0,
    userHasLiked: false,
    commentsCount: 0,
    tags: photo.ai_insights?.tags || [],
  }
}

export function PhotoProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [avatarMap, setAvatarMap] = useState<Record<string, string>>({})
  const requestInFlight = useRef(false)

  const ensureCreator = () => {
    if (user?.role !== "creator") {
      throw new Error("Only creators can perform this action")
    }
  }

  const hydratePostStats = useCallback((postBatch: FeedPost[]) => {
    if (!postBatch.length) return

    Promise.allSettled(
      postBatch.map(async (post) => {
        const [statsResult, commentsResult, likesResult] = await Promise.allSettled([
          getPhotoRatings(post.id),
          getPhotoComments(post.id),
          getPhotoLikes(post.id),
        ])

        return {
          id: post.id,
          stats: statsResult.status === "fulfilled" ? statsResult.value : null,
          commentsTotal: commentsResult.status === "fulfilled" ? commentsResult.value.total : null,
          likesStats: likesResult.status === "fulfilled" ? likesResult.value : null,
        }
      })
    ).then((results) => {
      const statsById = new Map<string, { average_rating: number; total_ratings: number }>()
      const commentsById = new Map<string, number>()
      const likesById = new Map<string, { total_likes: number; user_has_liked: boolean }>()
      results.forEach((result) => {
        if (result.status === "fulfilled") {
          if (result.value.stats) {
            statsById.set(result.value.id, result.value.stats)
          }
          if (typeof result.value.commentsTotal === "number") {
            commentsById.set(result.value.id, result.value.commentsTotal)
          }
          if (result.value.likesStats) {
            likesById.set(result.value.id, {
              total_likes: result.value.likesStats.total_likes,
              user_has_liked: result.value.likesStats.user_has_liked,
            })
          }
        }
      })

      if (statsById.size === 0 && commentsById.size === 0 && likesById.size === 0) return

      setPosts((prev) =>
        prev.map((post) => {
          const stats = statsById.get(post.id)
          const comments = commentsById.get(post.id)
          const likes = likesById.get(post.id)
          return {
            ...post,
            rating: stats ? stats.average_rating : post.rating,
            totalRatings: stats ? stats.total_ratings : post.totalRatings,
            commentsCount: typeof comments === "number" ? comments : post.commentsCount,
            likes: likes ? likes.total_likes : post.likes,
            userHasLiked: likes ? likes.user_has_liked : post.userHasLiked,
          }
        })
      )
    })
  }, [])

  useEffect(() => {
    if (!user?.profile_picture_url || !user._id) return
    setAvatarMap((prev) =>
      mergeAvatarEntries(prev, [
        { _id: user._id, username: user.username, profile_picture_url: user.profile_picture_url },
      ])
    )
  }, [user?._id, user?.username, user?.profile_picture_url])

  useEffect(() => {
    if (!avatarMap || Object.keys(avatarMap).length === 0) return
    setPosts((prev) =>
      prev.map((post) => {
        const resolved = avatarMap[post.creatorId || post.creator.username]
        if (resolved && resolved !== post.creator.avatar) {
          return { ...post, creator: { ...post.creator, avatar: resolved } }
        }
        return post
      })
    )
  }, [avatarMap])

  const resolveAvatarForUser = useCallback(
    async (creatorId?: string, username?: string) => {
      if (!creatorId && !username) return avatarMap

      if ((creatorId && avatarMap[creatorId]) || (username && avatarMap[username])) {
        return avatarMap
      }

      let page = 1
      let hasNext = true
      let merged = avatarMap
      const maxPages = 10

      while (hasNext && page <= maxPages) {
        try {
          const response = await listProfilePictures({ with_pictures_only: true, page, page_size: 100 })
          const nextMap = mergeAvatarEntries(merged, response.users)
          merged = nextMap

          const match = response.users.find(
            (u) => (creatorId && u._id === creatorId) || (username && u.username === username)
          )

          if (nextMap !== avatarMap) {
            setAvatarMap(nextMap)
          }

          if (match?.profile_picture_url) {
            return nextMap
          }

          hasNext = response.has_next
          page += 1
        } catch {
          break
        }
      }

      return merged
    },
    [avatarMap]
  )

  const loadPage = useCallback(
    async (pageToLoad: number, { reset = false }: { reset?: boolean } = {}) => {
      if (!isAuthenticated) {
        setPosts([])
        setHasMore(false)
        setCurrentPage(0)
        return false
      }

      if (requestInFlight.current) return false
      requestInFlight.current = true
      let hasNextPage = false

      if (reset) {
        setLoading(true)
        setHasMore(true)
        setCurrentPage(0)
      } else {
        setLoadingMore(true)
      }

      try {
        const [data, profilePictures] = await Promise.all([
          photoService.getAllPhotos({ page: pageToLoad, page_size: FEED_PAGE_SIZE }),
          pageToLoad === 1
            ? listProfilePictures({ with_pictures_only: true, page_size: 100 }).catch(() => null)
            : Promise.resolve(null),
        ])

        if (profilePictures?.users?.length) {
          setAvatarMap((prev) => mergeAvatarEntries(prev, profilePictures.users))
        }

        const avatars =
          profilePictures?.users?.length && pageToLoad === 1
            ? mergeAvatarEntries({}, profilePictures.users)
            : avatarMap

        let newlyAdded: FeedPost[] = []
        setPosts((prev) => {
          const base = reset ? [] : prev
          const existingIds = new Set(base.map((post) => post.id))
          newlyAdded = data.photos
            .map((photo) => mapPhotoToFeedPost(photo, avatars))
            .filter((post) => !existingIds.has(post.id))
          return [...base, ...newlyAdded]
        })

        setCurrentPage(data.page)
        hasNextPage = data.page < data.total_pages
        setHasMore(hasNextPage)

        if (newlyAdded.length) {
          hydratePostStats(newlyAdded)
        }
      } catch (error) {
        console.error("Failed to load photos", error)
      } finally {
        requestInFlight.current = false
        if (reset) {
          setLoading(false)
        } else {
          setLoadingMore(false)
        }
      }

      return hasNextPage
    },
    [isAuthenticated, avatarMap, hydratePostStats]
  )

  const refresh = useCallback(
    async (page = 1) => {
      const hasNext = await loadPage(1, { reset: true })
      if (page > 1 && hasNext) {
        for (let next = 2; next <= page; next += 1) {
          const nextHasPage = await loadPage(next)
          if (!nextHasPage) break
        }
      }
    },
    [loadPage]
  )

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore || currentPage === 0) return
    await loadPage(currentPage + 1)
  }, [currentPage, hasMore, loadPage, loading, loadingMore])

  useEffect(() => {
    if (!isAuthenticated) {
      setPosts([])
      setCurrentPage(0)
      setHasMore(false)
      setLoading(false)
      setLoadingMore(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated || loading || loadingMore || posts.length > 0) return
    refresh(1)
  }, [isAuthenticated, loading, loadingMore, posts.length, refresh])

  const upload = useCallback(async (payload: PhotoUploadPayload) => {
    ensureCreator()
    const photo = await photoService.uploadPhoto(payload)
    if (photo.profile_picture_url) {
      setAvatarMap((prev) =>
        mergeAvatarEntries(prev, [
          { _id: photo.creator_id, username: photo.username, profile_picture_url: photo.profile_picture_url },
        ])
      )
    }
    const avatars = await resolveAvatarForUser(photo.creator_id, photo.username)
    const mapped = mapPhotoToFeedPost(photo, avatars)
    setPosts((prev) => [mapped, ...prev])
    return mapped
  }, [user?.role, resolveAvatarForUser])

  const update = useCallback(async (photoId: string, payload: PhotoUpdatePayload) => {
    ensureCreator()
    const updated = await photoService.updatePhoto(photoId, payload)
    if (updated.profile_picture_url) {
      setAvatarMap((prev) =>
        mergeAvatarEntries(prev, [
          { _id: updated.creator_id, username: updated.username, profile_picture_url: updated.profile_picture_url },
        ])
      )
    }
    const avatars = await resolveAvatarForUser(updated.creator_id, updated.username)
    const mapped = mapPhotoToFeedPost(updated, avatars)
    setPosts((prev) => prev.map((post) => (post.id === photoId ? mapped : post)))
    return mapped
  }, [user?.role, resolveAvatarForUser])

  const fetchOne = useCallback(async (photoId: string) => {
    try {
      const photo = await photoService.getPhoto(photoId)
      if (photo.profile_picture_url) {
        setAvatarMap((prev) =>
          mergeAvatarEntries(prev, [
            { _id: photo.creator_id, username: photo.username, profile_picture_url: photo.profile_picture_url },
          ])
        )
      }
      const avatars = await resolveAvatarForUser(photo.creator_id, photo.username)
      return mapPhotoToFeedPost(photo, avatars)
    } catch (error) {
      console.error("Failed to fetch photo", error)
      return null
    }
  }, [resolveAvatarForUser])

  const remove = useCallback(async (photoId: string) => {
    ensureCreator()
    await photoService.deletePhoto(photoId)
    setPosts((prev) => prev.filter((post) => post.id !== photoId))
  }, [user?.role])

  const mutateLikes = useCallback((photoId: string, likes: number, userHasLiked?: boolean) => {
    setPosts((prev) => prev.map((post) => (post.id === photoId ? { ...post, likes, userHasLiked } : post)))
  }, [])

  const mutateRating = useCallback((photoId: string, rating: number, totalRatings: number) => {
    setPosts((prev) => prev.map((post) => (post.id === photoId ? { ...post, rating, totalRatings } : post)))
  }, [])

  const mutateComments = useCallback((photoId: string, totalComments: number) => {
    setPosts((prev) => prev.map((post) => (post.id === photoId ? { ...post, commentsCount: totalComments } : post)))
  }, [])

  const value = useMemo<PhotoContextValue>(
    () => ({
      posts,
      loading,
      loadingMore,
      hasMore,
      currentPage,
      refresh,
      loadMore,
      upload,
      update,
      remove,
      fetchOne,
      mutateLikes,
      mutateRating,
      mutateComments,
    }),
    [
      posts,
      loading,
      loadingMore,
      hasMore,
      currentPage,
      refresh,
      loadMore,
      upload,
      update,
      remove,
      fetchOne,
      mutateLikes,
      mutateRating,
      mutateComments,
    ]
  )

  return <PhotoContext.Provider value={value}>{children}</PhotoContext.Provider>
}

export function usePhotos() {
  const context = useContext(PhotoContext)
  if (!context) {
    throw new Error("usePhotos must be used within a PhotoProvider")
  }
  return context
}
