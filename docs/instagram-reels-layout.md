## Instagram‑style Reels Layout Guide

This repo now uses a single, vertical snap-scroll feed where each post is presented in a 9:16 mobile frame, with inline actions, caption/tags, and a rating popup. Use these steps to replicate in another project.

### 1) Core layout (feed)
- Wrap the feed in a plain container; let the body own scrolling (no nested scrollbars).
- Snap each post to the viewport:
```tsx
<main className="pt-16">
  <div className="snap-y snap-mandatory space-y-10 pb-16 px-2 md:px-4 lg:px-6">
    {posts.map((post) => (
      <section key={post.id} className="snap-start flex justify-center min-h-[calc(100vh-96px)]">
        {/* post card */}
      </section>
    ))}
  </div>
</main>
```

### 2) Post card structure
- Keep it borderless, centered, max width ~520px.
- Header with avatar/username/location.
- Media frame: 9:16, `object-cover`, rounded corners.
- Actions row: like, comment toggle, rating trigger with average.
- Caption + tags beneath actions.
```tsx
<div className="w-full max-w-[520px] flex flex-col items-center">
  <header className="flex items-center gap-3 px-4 py-3 w-full">
    {/* avatar + username + location */}
  </header>
  <div className="flex-1 flex items-center justify-center w-full">
    <div className="w-full max-w-[440px] aspect-[9/16] max-h-[78vh] rounded-xl overflow-hidden bg-black shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]">
      <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
    </div>
  </div>
  <div className="flex flex-wrap items-center gap-3 px-4 py-4 w-full">
    {/* like button, comment button, rating trigger, title */}
  </div>
  <div className="px-4 pb-6 w-full space-y-2">
    <p className="text-sm text-white/80">{post.caption || "No caption"}</p>
    <div className="flex flex-wrap gap-2">
      {post.tags?.slice(0, 6).map((tag) => (
        <span key={tag} className="text-[11px] px-2 py-1 rounded-full bg-white/5 text-white">
          #{tag}
        </span>
      ))}
    </div>
  </div>
</div>
```

### 3) Actions & state
- Likes: use `toggleLike` + `getPhotoLikes` then `mutateLikes(photoId, total, userHasLiked)`.
- Comments: `openCommentsFor` toggles the right drawer on desktop (or overlay on mobile).
- Rating: a compact star button showing average; opens a popup with `RatingSection`.
```tsx
const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);
const [ratingTarget, setRatingTarget] = useState<string | null>(null);

<button onClick={() => handleToggleLike(post.id)}>...</button>
<button onClick={() => setOpenCommentsFor(showComments ? null : post.id)}>Comments</button>
<button onClick={() => setRatingTarget(post.id)}>
  <Star className="text-amber-300" />
  <span>{post.rating?.toFixed(1) ?? "0.0"}</span>
</button>
```

### 4) Rating popup
- Use the shared `Dialog` component and `RatingSection`.
```tsx
<Dialog open={!!ratingTarget} onOpenChange={(open) => !open && setRatingTarget(null)}>
  <DialogContent className="bg-black text-white border border-white/10 max-w-md">
    <DialogHeader>
      <DialogTitle className="flex items-center gap-2">
        <Star className="w-5 h-5 text-amber-300" /> Rate this post
      </DialogTitle>
    </DialogHeader>
    {ratingTarget && (
      <RatingSection
        photoId={ratingTarget}
        rating={posts.find((p) => p.id === ratingTarget)?.rating ?? 0}
        totalRatings={posts.find((p) => p.id === ratingTarget)?.totalRatings ?? 0}
      />
    )}
  </DialogContent>
</Dialog>
```

### 5) Comments drawer
- Desktop: right column (~360px) next to the post; mobile: overlay sheet.
- Hide inner scrollbar to avoid double bars.
```tsx
{showComments && (
  <div className="rounded-3xl bg-black/90 backdrop-blur-md shadow-[0_25px_80px_-35px_rgba(0,0,0,0.9)] flex flex-col">
    <div className="flex items-center justify-between px-4 py-3">
      <p className="font-semibold text-white">Comments</p>
      <button onClick={() => setOpenCommentsFor(null)} className="text-xs text-white/70 px-3 py-1 rounded-full bg-white/10 lg:hidden">
        Close
      </button>
    </div>
    <div className="flex-1 p-4 scrollbar-hide">
      <CommentSection postId={post.id} />
    </div>
  </div>
)}
```

### 6) Scroll behavior
- Let body handle scrolling; remove inner overflow on the main feed container.
- Keep snap classes on the feed list for IG-like per-post scroll stops.
- Use `scrollbar-hide` on nested panes (comments, modals) to avoid multiple visible scrollbars.

### 7) Styling utilities
- `scrollbar-hide` (globals):
```css
.scrollbar-hide { scrollbar-width: none; -ms-overflow-style: none; }
.scrollbar-hide::-webkit-scrollbar { display: none; }
```
- Smooth scrolling: `html { scroll-behavior: smooth; }`.
- Dark reel surface: backgrounds `bg-black`, accents `text-white/80`, subtle shadows, no borders.

### 8) Data hooks used
- `usePhotos()` provides `posts`, `loadMore`, `mutateLikes`, `mutateComments`, `mutateRating`.
- Likes: `toggleLike`, `getPhotoLikes`.
- Comments: `CommentSection` handles fetch/post and calls `mutateComments`.
- Rating: `RatingSection` fetches/sets averages and calls `mutateRating`.

### 9) Key class patterns (Tailwind)
- Snap list: `snap-y snap-mandatory space-y-10`.
- Post container: `max-w-[520px] flex flex-col items-center`.
- Media frame: `max-w-[440px] aspect-[9/16] max-h-[78vh] rounded-xl overflow-hidden bg-black object-cover`.
- Actions row: `flex flex-wrap items-center gap-3 px-4 py-4`.
- Tags: `text-[11px] px-2 py-1 rounded-full bg-white/5 text-white`.

### 10) Files changed (reference)
- `components/feed/feed-layout.tsx`: IG-style layout, snap feed, actions, rating popup, comments drawer.
- `styles/globals.css`: smooth scroll + scrollbar-hide utility.
- `components/feed/post-detail-modal.tsx`: hides inner scrollbar for consistency.

Copy these patterns into the other project’s feed screen, wire it to its photo/like/comment/rating APIs, and reuse the same UI components (`CommentSection`, `RatingSection`, `Dialog`, `usePhotos` mutations). That will replicate the current Instagram Reels-like experience. 
