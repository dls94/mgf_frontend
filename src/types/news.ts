export interface News {
  id: string
  title: string
  content: string
  cover_image_url: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
}
