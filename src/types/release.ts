// src/types/release.ts

export type ReleaseType = 'SINGLE' | 'EP' | 'ALBUM'

export interface Track {
  track_number: number
  title: string
  duration_seconds: number
  isrc: string | null
}

export interface Release {
  id: string
  title: string
  artist_id: string | null
  release_type: ReleaseType
  release_date: string
  cover_url: string | null
  spotify_url?: string | null
  /** Lien unique vers toutes les plateformes (ampl.ink, Linktree…). */
  smart_link_url?: string | null
  upc?: string | null
  is_published?: boolean
  is_featured?: boolean
  tracks?: Track[]
}
