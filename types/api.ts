export type UserRole = "creator" | "consumer"

export interface TokenResponse {
  access_token: string
  token_type?: string
}

export interface UserResponse {
  _id: string
  email: string
  username: string
  role: UserRole
  profile_picture_url?: string | null
  created_at: string
}

export interface UserRegisterPayload {
  email: string
  username: string
  password: string
}

export interface UserLoginPayload {
  email: string
  password: string
}

export interface PhotoResponse {
  _id: string
  creator_id: string
  username: string
  title: string
  caption?: string | null
  location?: string | null
  people_present: string[]
  cloudinary_url: string
  thumbnail_url?: string | null
  profile_picture_url?: string | null
  upload_date: string
  average_rating: number
  total_ratings: number
  total_likes?: number
  ai_insights?: {
    tags?: string[]
    categories?: string[]
    dominant_colors?: string[]
    caption?: string
  }
}

export interface PhotoListResponse {
  photos: PhotoResponse[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface PhotoUploadPayload {
  file: File
  title: string
  caption?: string
  location?: string
  people_present?: string[]
}

export interface PhotoUpdatePayload {
  title?: string | null
  caption?: string | null
  location?: string | null
  people_present?: string[] | null
}

export interface CommentResponse {
  _id: string
  photo_id: string
  user_id: string
  username: string
  profile_picture_url?: string | null
  content: string
  created_at: string
  updated_at: string
}

export interface CommentListResponse {
  comments: CommentResponse[]
  total: number
}

export interface RatingResponse {
  _id: string
  photo_id: string
  user_id: string
  rating: number
}

export interface RatingStats {
  average_rating: number
  total_ratings: number
  rating_distribution: Record<string, number>
}

export interface LikeResponse {
  _id: string
  photo_id: string
  user_id: string
  liked: boolean
}

export interface PhotoLikeStats {
  total_likes: number
  user_has_liked: boolean
}

export interface UserProfilePicture {
  _id: string
  username: string
  role: UserRole
  profile_picture_url?: string | null
  created_at: string
}

export interface ProfilePicturesListResponse {
  users: UserProfilePicture[]
  total: number
  page: number
  page_size: number
  has_next: boolean
}

export interface FeedPost {
  id: string
  creatorId?: string
  creator: { username: string; avatar: string }
  title: string
  location: string
  image: string
  caption: string
  rating: number
  totalRatings: number
  likes: number
  userHasLiked?: boolean
  commentsCount: number
  tags?: string[]
}
