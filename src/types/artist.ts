// src/types/artist.ts

export interface Artist {
  id: string
  name: string
  bio: string | null
  spotify_url: string | null
  instagram_url: string | null
  picture_url: string | null
  /** Ancien artiste du label : ses sorties restent au catalogue, il n’apparaît plus dans le roster. */
  is_former: boolean
}