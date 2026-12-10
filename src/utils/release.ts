import type { Release } from '../types/release'

/** Lien « Écouter » principal : le smart link (toutes plateformes) avant Spotify. */
export function listenUrl(release: Release): string | null {
  return release.smart_link_url || release.spotify_url || null
}

/** 185 → « 3:05 ». */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
