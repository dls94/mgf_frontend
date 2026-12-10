/** Passage d'un artiste invité dans Magnify Moments (live vidéo sur YouTube). */
export interface Moment {
  id: string
  guest_name: string
  youtube_url: string
  youtube_video_id: string
  thumbnail_url: string
  title: string | null
  description: string | null
  recorded_on: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
}

/** Page de contenu éditable depuis le back-office. */
export interface SitePage {
  slug: string
  title: string
  body: string
  updated_at: string
}
