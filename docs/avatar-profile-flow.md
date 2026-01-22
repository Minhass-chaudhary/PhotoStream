# Avatar & Profile Picture Flow in PhotoStream

This doc explains how user avatars/profile pictures are surfaced across the app (uploader headers, comment authors, cards). It’s written so you can replicate the approach in another project.

## API contracts we rely on
- `GET /api/auth/profile-pictures`: paginated list of users with `username`, `_id`, and optional `profile_picture_url`. Accepts `with_pictures_only` to filter to users that actually have avatars.
- `GET /api/photos` and `GET /api/photos/:id`: each photo can include `creator_id`, `username`, and (added on client in `types/api.ts`) `profile_picture_url`.
- Authenticated user data (`/api/auth/me`) includes `profile_picture_url`.

## Data shapes (TypeScript)
```ts
// types/api.ts
export interface UserProfilePicture {
  _id: string
  username: string
  profile_picture_url?: string | null
}

export interface PhotoResponse {
  _id: string
  creator_id: string
  username: string
  profile_picture_url?: string | null // added so photos can carry uploader avatars
  // ... other fields
}
```

## Core idea: a shared avatar map
We maintain an in-memory map of avatars keyed by both user ID and username. Wherever we render a person, we ask this map first, then fall back to placeholders.

- Source of truth lives in `context/photo-context.tsx`.
- `mergeAvatarEntries` ingests arrays of `UserProfilePicture` and writes `map[id] = url` and `map[username] = url`.
- The map is updated from:
  - `/api/auth/profile-pictures` (initial load; paginated fetch for misses).
  - Any `PhotoResponse.profile_picture_url` seen when fetching/uploading/updating a photo.
  - The logged-in user (`/api/auth/me`), so your own posts/comments reflect new avatars immediately.

## How photos become cards with avatars
- `mapPhotoToFeedPost` (in `photo-context`) builds each feed/explore/search card object.
- It chooses `photo.profile_picture_url` first, then `avatarMap[creator_id]`, then `avatarMap[username]`, and finally a DiceBear placeholder.
- When photos load (`loadPosts`), we fetch photos + profile-pictures in parallel, prime the map, and then map each photo to include an avatar.
- If a later fetch finds a new avatar, a `useEffect` overwrites post creator avatars from the updated map so cards refresh without reloads.

## When a photo is fetched/updated/uploaded
- `fetchOne`, `upload`, and `update` all:
  1) Merge any `profile_picture_url` from the photo into the map.
  2) Call `resolveAvatarForUser` to fill in missing entries by paging through `/api/auth/profile-pictures` (up to 10 pages).
  3) Map the photo to a feed post with the resolved avatar.

## Comment avatars
- `components/feed/comment-section.tsx` loads comments + `listProfilePictures` in parallel.
- It builds a lookup map by username and user_id from `profile-pictures`, then picks avatar in this order:
  1) `comment.profile_picture_url` (if the API returns it)
  2) lookup by `comment.user_id`
  3) lookup by `comment.username`
  4) fallback DiceBear URL seeded by username
- When a user posts a new comment, their `profile_picture_url` (from auth context) is injected into the lookup so their just-posted comment shows the correct avatar immediately.

## Uploader header (post detail modal)
- The modal consumes `FeedPost.creator.avatar`, which is already resolved via the mapping above. No extra fetch is done; correctness depends on the shared avatar map.

## Fallback strategy
- Placeholders are deterministic DiceBear URLs seeded by username so the same user gets a consistent fallback across sessions.
- Because we key by both user ID and username, changes to a username still resolve as long as either key matches.

## Steps to replicate in another app
1) Ensure your API returns:
   - A profile-pictures endpoint listing user IDs, usernames, and avatar URLs.
   - Photo/detail endpoints that include uploader ID and username (ideally also `profile_picture_url`).
   - Authenticated user info with `profile_picture_url`.
2) Create a shared avatar map (id + username keys) in a context/store.
3) On startup, fetch profile-pictures (with-pictures-only) and prime the map.
4) When loading photos, map each photo to a view model that selects avatar in this priority:
   `photo.profile_picture_url -> avatarMap[creator_id] -> avatarMap[username] -> placeholder`.
5) When encountering a miss, page through profile-pictures until you find the user (cap pages to avoid runaway).
6) Whenever you see a `profile_picture_url` in any response (photos, auth/me, comments), merge it into the map and re-derive any view models that depend on it.
7) In comments, combine the per-page lookup with the shared map if you want; the key is the same selection order: comment-supplied URL, lookup by id/username, then fallback.

## Files to read in this repo
- `context/photo-context.tsx` — avatar map, merging, paging, and mapping photos to posts.
- `types/api.ts` — includes `profile_picture_url` on `PhotoResponse` and `UserProfilePicture`.
- `components/feed/comment-section.tsx` — comment avatar resolution order and fallback.
- `components/feed/post-detail-modal.tsx` — consumes the mapped `creator.avatar`.
- `components/feed/post-card.tsx` — shows avatars on grid cards (fed by `photo-context`).

Use this flow as a drop-in pattern: keep a shared avatar cache keyed by both id and username, hydrate it from any endpoint that returns avatars, and always resolve with a consistent priority before falling back to placeholders.
