## Instagram‑style Reels Layout (v2) — with Mobile Cropper, Profile Edit/Delete, Clean URLs

Use this guide to reproduce the current experience in another project. It includes the snap feed, rating popup, mobile search toggle, clean `/feed` URLs (no `page` param), single scrollbar, profile post edit/delete via modal, and a 9:16 upload cropper.

### 1) Feed layout (single scroll, snap per post)
- Let the body own scrolling. No inner scroll container on the feed list.
- Snap each post to the viewport:
```tsx
<main className="pt-16 min-h-screen">
  <div className="snap-y snap-mandatory space-y-10 pb-16 px-2 md:px-4 lg:px-6">
    {posts.map((post) => (
      <section key={post.id} className="snap-start flex justify-center min-h-[calc(100vh-96px)]">
        {/* post card */}
      </section>
    ))}
  </div>
</main>
```
- Post card: centered, `max-w-[520px]`, header (avatar/username/location), 9:16 media frame (`object-cover`), actions row (like, comment toggle, rating button with average), caption/tags below.

### 2) Media frame
- 9:16 vertical frame, dark background, rounded:
```tsx
<div className="w-full max-w-[440px] aspect-[9/16] max-h-[78vh] rounded-xl overflow-hidden bg-black shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]">
  <img src={post.image} className="h-full w-full object-cover" />
</div>
```

### 3) Actions & state
- Likes: `toggleLike` + `getPhotoLikes`, then `mutateLikes(photoId, total, userHasLiked)`.
- Comments: `openCommentsFor` toggles the right drawer/overlay; drawer has hidden scrollbar (`scrollbar-hide`).
- Rating: star button shows average; opens a popup with `RatingSection`.
```tsx
const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);
const [ratingTarget, setRatingTarget] = useState<string | null>(null);
// ...
<button onClick={() => setRatingTarget(post.id)}>
  <Star className="text-amber-300" />
  <span>{post.rating?.toFixed(1) ?? "0.0"}</span>
</button>
```

### 4) Rating popup
- Use shared `Dialog` + `RatingSection`:
```tsx
<Dialog open={!!ratingTarget} onOpenChange={(o) => !o && setRatingTarget(null)}>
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
- Desktop right column (~360px) or mobile overlay.
- Hide inner scrollbar to avoid double bars:
```tsx
{showComments && (
  <div className="rounded-3xl bg-black/90 backdrop-blur-md shadow-[0_25px_80px_-35px_rgba(0,0,0,0.9)] flex flex-col overflow-visible">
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

### 6) Search
- Desktop search bar in header.
- Mobile toggle: tapping the search icon reveals an input below the header, auto-focuses, and wires to the same handler (`onSearchChange`).

### 7) Search filtering logic
- Ignore captions; filter only by title, tags, creator, location:
```ts
const haystacks = [post.title, post.tags?.join(" "), post.creator.username, post.location];
```

### 8) Clean URL (no `?page=`)
- Keep pagination internal; on load/scroll, strip `page` param:
```ts
useEffect(() => {
  if (currentPage <= 0) return;
  const pageParam = searchParams.get("page");
  if (pageParam) {
    const next = new URLSearchParams(searchParams);
    next.delete("page");
    setSearchParams(next, { replace: true });
  }
}, [currentPage, searchParams, setSearchParams]);
```

### 9) Scrollbars
- Body scroll only; feed list has no inner overflow.
- Utility to hide inner scrollbars:
```css
.scrollbar-hide { scrollbar-width: none; -ms-overflow-style: none; }
.scrollbar-hide::-webkit-scrollbar { display: none; }
```
- Apply `scrollbar-hide` to comment drawers and modals to avoid multiple bars.

### 10) Upload cropper (9:16 frame)
- In `UploadForm`, add a 9:16 preview frame with drag + zoom, then crop client-side (1080x1920) before upload:
  - Track `zoom`, `offset`, and `imgDims`.
  - On submit, draw onto a canvas with the fixed 9:16 size and replace the file with the cropped blob.
  - Controls: drag to reposition, range slider or +/- for zoom, Reset button.
  - Frame: `max-w-[360px] aspect-[9/16] rounded-xl bg-black overflow-hidden`.

### 11) Profile post edit/delete
- Profile grid opens `PostDetailModal` on click; modal already has owner-only Edit/Delete.
- After update/delete, reload the creator’s posts:
  - `ProfileGrid` accepts `onChanged` and calls it on `onUpdated`/`onDeleted`.
  - `ProfileLayout` uses a memoized `loadOwn()` (creator) and passes it to the grid; non-creators still show liked posts.

### 12) Files touched (current version)
- `components/feed/feed-layout.tsx` — snap feed, rating popup, search, URL cleanup, scroll handling, comments drawer.
- `components/feed/header.tsx` — mobile search toggle.
- `components/feed/upload-form.tsx` — 9:16 drag/zoom cropper before upload.
- `components/feed/post-detail-modal.tsx` — owner actions + callbacks for updates/deletes.
- `components/profile/profile-layout.tsx` — stable load and refresh after edits/deletes.
- `components/profile/profile-grid.tsx` — opens modal and triggers refresh callbacks.
- `styles/globals.css` — smooth scroll + scrollbar-hide utility.

### 13) Pitfalls to avoid
- Don’t reintroduce inner scroll containers on the feed list; otherwise you’ll get double scrollbars.
- Keep search filtering to title/tags/creator/location; exclude captions to avoid false positives.
- Ensure the `page` query param is stripped each render; otherwise URLs will show `?page=...`.
- When wiring the cropper, always check `preview` and `imgDims` before drawing to canvas; fallback to original file if missing.
- When refreshing profile posts, call the `onChanged` callback after edit/delete so the grid updates, but avoid tying creator load to feed changes (prevents modal flicker).

Follow these steps to replicate the current IG Reels-like UX in another project while keeping the clean URL, single scrollbar, cropper, mobile search, and profile edit/delete flows. 
