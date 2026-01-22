"use client"

import { useCallback, useEffect, useState } from "react"
import { Compass, Plane, Trees, Users, Utensils, Palette, Building2 } from "lucide-react"
import { Sidebar } from "@/components/feed/sidebar"
import { Header } from "@/components/feed/header"
import { ExploreGrid } from "@/components/explore/explore-grid"
import { CategoryFilter } from "@/components/explore/category-filter"
import { useAuth } from "@/context/auth-context"
import { getAllPhotos, searchPhotos } from "@/services/photo.service"
import { SEO } from "@/components/seo/seo"
import { UploadDrawer } from "@/components/feed/upload-drawer"

type ExplorePost = {
  id: string
  image: string
  title: string
  creator: string
  creatorId?: string
  likes: number
  category: string
  caption?: string
  location?: string
  tags?: string[]
}

export function ExploreLayout() {
  const { user } = useAuth()
  const isCreator = user?.role === "creator"
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [posts, setPosts] = useState<ExplorePost[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [availableTags, setAvailableTags] = useState<string[]>([])
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [showUpload, setShowUpload] = useState(false)

  const categories = [
    { id: "all", label: "All", icon: <Compass className="w-4 h-4" /> },
    { id: "nature", label: "Nature", icon: <Trees className="w-4 h-4" /> },
    { id: "travel", label: "Travel", icon: <Plane className="w-4 h-4" /> },
    { id: "people", label: "People", icon: <Users className="w-4 h-4" /> },
    { id: "food", label: "Food", icon: <Utensils className="w-4 h-4" /> },
    { id: "art", label: "Art", icon: <Palette className="w-4 h-4" /> },
    { id: "urban", label: "Urban", icon: <Building2 className="w-4 h-4" /> },
  ]

  const fetchCategory = useCallback(
    async (categoryId: string, tagOverride?: string | null) => {
      setLoading(true)
      setError("")
      try {
        const queryTag = tagOverride || (categoryId !== "all" ? categoryId : null)
        const data =
          !queryTag || categoryId === "all"
            ? await getAllPhotos({ page: 1, page_size: 30 })
            : await searchPhotos({ q: queryTag, page: 1, page_size: 30 })

        const mapped = data.photos.map<ExplorePost>((photo) => ({
          id: photo._id,
          image: photo.thumbnail_url || photo.cloudinary_url,
          title: photo.title,
          creator: photo.username || photo.creator_id,
          creatorId: photo.creator_id,
          likes: photo.total_likes || 0,
          category: categoryId,
          caption: photo.caption || "",
          location: photo.location || "Unknown",
          tags: photo.ai_insights?.tags || [],
        }))
        setPosts(mapped)
        const tags = new Set<string>()
        mapped.forEach((p) => p.tags?.forEach((t) => tags.add(t)))
        setAvailableTags(Array.from(tags).slice(0, 20))
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load explore feed"
        setError(message)
        setPosts([])
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    setActiveTag(null)
    fetchCategory(selectedCategory, null)
  }, [selectedCategory, fetchCategory])

  useEffect(() => {
    if (activeTag) {
      fetchCategory(selectedCategory, activeTag)
    }
  }, [activeTag, selectedCategory, fetchCategory])

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Explore" description="Discover trending photos across PhotoStream." />
      <Header isCreator={isCreator} onCreateClick={() => isCreator && setShowUpload(true)} />

      <div className="flex pt-16 pb-20 md:pb-0">
        <Sidebar onCreateClick={() => isCreator && setShowUpload(true)} isCreator={isCreator} />

        <main className="flex-1 md:ml-64 overflow-y-auto pb-20 md:pb-0">
          <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Explore</h1>
            <p className="text-muted-foreground mb-8">Discover amazing photos from creators worldwide</p>

            <CategoryFilter categories={categories} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
            {availableTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {availableTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
                    className={`text-xs px-3 py-1.5 rounded-full border transition ${
                      activeTag === tag
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-secondary text-foreground border-border hover:bg-secondary/80"
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}

            {error && <div className="text-destructive text-sm mb-4">{error}</div>}
            {loading ? (
              <div className="text-muted-foreground">Loading photos...</div>
            ) : (
              <ExploreGrid posts={posts} />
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
