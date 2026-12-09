import type { Artist } from '../../types/artist'

interface ArtistSelectProps {
  id?: string
  artists: Artist[]
  value: string
  onChange: (value: string) => void
  emptyLabel?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

function ArtistSelect({ artists, value, onChange, emptyLabel = '— Aucun —', ...rest }: ArtistSelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      <option value="">{emptyLabel}</option>
      {artists.map((artist) => (
        <option key={artist.id} value={artist.id}>
          {artist.name}
        </option>
      ))}
    </select>
  )
}

export default ArtistSelect
