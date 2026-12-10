import type { Artist } from '../../types/artist'
import { apiGet } from './client'

export function getArtists(): Promise<Artist[]> {
  return apiGet<Artist[]>('/artists')
}

/** Artistes actuels du label (sans les anciens artistes), pour la page Artistes. */
export function getCurrentArtists(): Promise<Artist[]> {
  return apiGet<Artist[]>('/artists?current_only=true')
}

export function getArtist(id: string): Promise<Artist> {
  return apiGet<Artist>(`/artists/${encodeURIComponent(id)}`)
}
