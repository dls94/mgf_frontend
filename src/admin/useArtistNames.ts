import { artistsApi } from '../services/api/admin'
import type { Artist } from '../types/artist'
import { useAsync } from '../hooks/useAsync'

/** Artistes du label, pour les listes déroulantes et l'affichage des noms. */
export function useArtists() {
  const { data } = useAsync<Artist[]>(artistsApi.list)
  const artists = data ?? []
  const nameOf = (id: string | null) =>
    id ? (artists.find((artist) => artist.id === id)?.name ?? '—') : '—'

  return { artists, nameOf }
}
