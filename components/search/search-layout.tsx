"use client"

import { useEffect, useMemo, useState } from "react"
import { Filter, Search as SearchIcon } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { Sidebar } from "@/components/feed/sidebar"
import { Header } from "@/components/feed/header"
import { SearchBar } from "@/components/search/search-bar"
import { SearchResults, PostResult, UserResult } from "@/components/search/search-results"
import { searchPhotos } from "@/services/photo.service"
import { useAuth } from "@/context/auth-context"
import { SEO } from "@/components/seo/seo"
import { PostDetailModal } from "@/components/feed/post-detail-modal"
import { UploadDrawer } from "@/components/feed/upload-drawer"

type SortOption = "relevance" | "newest" | "oldest" | "most_liked" | "top_rated"

export function SearchLayout() {
  const { user } = useAuth()
  const isCreator = user?.role === "creator"
  const [params, setParams] = useSearchParams()
  const initialQuery = params.get("q") || ""
  const initialLocation = params.get("location") || ""
  const initialSort = (params.get("sort") as SortOption) || "relevance"
  const initialStart = params.get("start") || ""
  const initialEnd = params.get("end") || ""

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [locationFilter, setLocationFilter] = useState(initialLocation)
  const [searchType, setSearchType] = useState<"posts" | "users">("posts")
  const [hasSearched, setHasSearched] = useState(Boolean(initialQuery || initialLocation))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [postResults, setPostResults] = useState<PostResult[]>([])
  const [lastQueryKey, setLastQueryKey] = useState("")
  const [sort, setSort] = useState<SortOption>(initialSort)
  const [startDate, setStartDate] = useState(initialStart)
  const [endDate, setEndDate] = useState(initialEnd)
  const [selectedPost, setSelectedPost] = useState<PostResult | null>(null)
  const [showUpload, setShowUpload] = useState(false)

  const userResults: UserResult[] = useMemo(() => {
    const creatorMap = new Map<string, UserResult>()
    postResults.forEach((post) => {
      if (!creatorMap.has(post.creator)) {
        creatorMap.set(post.creator, {
          id: post.creator,
          username: post.creator,
          displayName: post.creator,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.creator}`,
          followers: 0,
          posts: 0,
        })
      }
      const entry = creatorMap.get(post.creator)
      if (entry) {
        entry.posts += 1
      }
    })
    return Array.from(creatorMap.values())
  }, [postResults])

  const handleSearch = async (queryOverride?: string, locationOverride?: string, updateUrl = true) => {
    const term = (queryOverride ?? searchQuery).trim()
    const loc = (locationOverride ?? locationFilter).trim()
    if (!term && !loc) return

    setHasSearched(true)
    setError("")
    setLoading(true)
    const queryKey = `${term}|${loc}|${sort}|${startDate}|${endDate}`

    if (updateUrl) {
      const next = new URLSearchParams()
      if (term) next.set("q", term)
      if (loc) next.set("location", loc)
      if (sort && sort !== "relevance") next.set("sort", sort)
      if (startDate) next.set("start", startDate)
      if (endDate) next.set("end", endDate)
      setParams(next)
    }

    try {
      const data = await searchPhotos({ q: term || null, location: loc || null, page: 1, page_size: 30 })
      let mapped = data.photos.map<PostResult>((photo) => ({
        id: photo._id,
        title: photo.title,
        image: photo.thumbnail_url || photo.cloudinary_url,
        creator: photo.username || photo.creator_id,
        creatorId: photo.creator_id,
        likes: photo.total_likes || 0,
        tags: photo.ai_insights?.tags || [],
        rating: photo.average_rating || 0,
        totalRatings: photo.total_ratings || 0,
        uploadDate: photo.upload_date,
        caption: photo.caption || "",
        location: photo.location || "Unknown",
        commentsCount: 0,
      }))

      // Client-side date filter (since API doesn't support date filtering)
      if (startDate) {
        const start = new Date(startDate)
        mapped = mapped.filter((p) => !p.uploadDate || new Date(p.uploadDate) >= start)
      }
      if (endDate) {
        const end = new Date(endDate)
        mapped = mapped.filter((p) => !p.uploadDate || new Date(p.uploadDate) <= end)
      }

      // Sorting client-side based on available fields
      mapped = mapped.sort((a, b) => {
        switch (sort) {
          case "newest":
            return new Date(b.uploadDate || 0).getTime() - new Date(a.uploadDate || 0).getTime()
          case "oldest":
            return new Date(a.uploadDate || 0).getTime() - new Date(b.uploadDate || 0).getTime()
          case "most_liked":
            return (b.likes ?? 0) - (a.likes ?? 0)
          case "top_rated":
            return (b.rating ?? 0) - (a.rating ?? 0)
          default:
            return 0
        }
      })
      setPostResults(mapped)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Search failed"
      setError(message)
      setPostResults([])
    } finally {
      setLastQueryKey(queryKey)
      setLoading(false)
    }
  }

  useEffect(() => {
    const q = params.get("q") || ""
    const loc = params.get("location") || ""
    const sortParam = (params.get("sort") as SortOption) || "relevance"
    const startParam = params.get("start") || ""
    const endParam = params.get("end") || ""
    const paramKey = `${q}|${loc}|${sortParam}|${startParam}|${endParam}`
    setSearchQuery(q)
    setLocationFilter(loc)
    setSort(sortParam)
    setStartDate(startParam)
    setEndDate(endParam)
    if ((q || loc || startParam || endParam) && paramKey !== lastQueryKey) {
      handleSearch(q, loc, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, lastQueryKey])

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Search" description="Search photos and creators on PhotoStream." />
      <Header isCreator={isCreator} onCreateClick={() => isCreator && setShowUpload(true)} />

      <div className="flex pt-16 pb-20 md:pb-0">
        <Sidebar onCreateClick={() => isCreator && setShowUpload(true)} isCreator={isCreator} />

        <main className="flex-1 md:ml-64 overflow-y-auto pb-20 md:pb-0">
          <div className="max-w-4xl mx-auto p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Search</h1>
            <p className="text-muted-foreground mb-8">Find photos and creators</p>

            <SearchBar value={searchQuery} onChange={setSearchQuery} onSearch={() => handleSearch()} />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 mt-3">
              <label className="text-sm text-muted-foreground" htmlFor="location-filter">
                Location filter (optional)
              </label>
              <input
                id="location-filter"
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch()
                }}
                placeholder="City or country"
                className="w-full sm:max-w-xs px-3 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortOption)
                    handleSearch(undefined, undefined, true)
                  }}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-input text-foreground"
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="most_liked">Most liked</option>
                  <option value="top_rated">Top rated</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-16">From</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  onBlur={() => handleSearch(undefined, undefined, true)}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-input text-foreground"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-16">To</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  onBlur={() => handleSearch(undefined, undefined, true)}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-input text-foreground"
                />
              </div>
            </div>

            {error && <p className="text-sm text-destructive mt-3">{error}</p>}
            {loading && <p className="text-sm text-muted-foreground mt-3">Searching photos...</p>}

            {hasSearched && (
              <div className="flex gap-6 mt-8 mb-8 border-b border-border">
                <button
                  onClick={() => setSearchType("posts")}
                  className={`px-4 py-2 font-semibold border-b-2 transition ${
                    searchType === "posts"
                      ? "text-primary border-primary"
                      : "text-muted-foreground hover:text-foreground border-transparent"
                  }`}
                >
                  Posts
                </button>
                <button
                  onClick={() => setSearchType("users")}
                  className={`px-4 py-2 font-semibold border-b-2 transition ${
                    searchType === "users"
                      ? "text-primary border-primary"
                      : "text-muted-foreground hover:text-foreground border-transparent"
                  }`}
                >
                  Creators
                </button>
              </div>
            )}

            {hasSearched && searchType === "posts" && (
              <SearchResults
                results={postResults}
                type="posts"
                onOpenPost={(post) => setSelectedPost(post)}
                onTagClick={(tag) => {
                  setSearchQuery(tag)
                  setHasSearched(true)
                  setParams(new URLSearchParams({ q: tag }))
                  handleSearch(tag, undefined, false)
                }}
              />
            )}
            {hasSearched && searchType === "users" && <SearchResults results={userResults} type="users" />}

            {!hasSearched && (
              <div className="text-center py-16">
                <div className="text-muted-foreground flex justify-center mb-4">
                  <SearchIcon className="w-10 h-10" />
                </div>
                <p className="text-muted-foreground text-lg">Start searching to discover new content</p>
              </div>
            )}
          </div>
        </main>
      </div>
      {selectedPost && (
        <PostDetailModal
          post={{
            id: selectedPost.id,
            creatorId: selectedPost.creatorId,
            creator: {
              username: selectedPost.creator,
              avatar: "/placeholder.svg",
            },
            title: selectedPost.title,
            location: selectedPost.location || "Unknown",
            image: selectedPost.image,
            caption: selectedPost.caption || "",
            rating: selectedPost.rating || 0,
            totalRatings: selectedPost.totalRatings || 0,
            likes: selectedPost.likes || 0,
            userHasLiked: selectedPost.userHasLiked,
            commentsCount: selectedPost.commentsCount || 0,
            tags: selectedPost.tags || [],
          }}
          onClose={() => setSelectedPost(null)}
        />
      )}
      {showUpload && isCreator && (
        <UploadDrawer onClose={() => setShowUpload(false)} onUploadSuccess={() => setShowUpload(false)} />
      )}
    </div>
  )
}
