import { Link } from 'react-router-dom'

import type { Artist } from '../../../types/artist'
import type { Release } from '../../../types/release'
import { RELEASE_TYPE_LABELS, truncate } from '../../../utils/format'

interface FeaturedReleaseProps {
  release: Release
  artist: Artist | null
}

function FeaturedRelease({ release, artist }: FeaturedReleaseProps) {
  return (
    <div className="featured">
      <div className="featured__cover">
        {release.cover_url ? (
          <img src={release.cover_url} alt={`Pochette de ${release.title}`} />
        ) : (
          <div className="release-card__placeholder" aria-hidden="true">
            <span>{release.title}</span>
          </div>
        )}
      </div>

      <div className="featured__info">
        <p className="featured__type">{RELEASE_TYPE_LABELS[release.release_type]}</p>
        <h3 className="featured__title">{release.title}</h3>
        {artist && <p className="featured__artist">{artist.name}</p>}

        {release.spotify_url ? (
          <a className="button-gold" href={release.spotify_url} target="_blank" rel="noreferrer">
            Écouter
          </a>
        ) : (
          <Link className="button-gold" to="/releases">
            Découvrir
          </Link>
        )}
      </div>

      {artist?.bio && <p className="featured__bio">{truncate(artist.bio, 220)}</p>}
    </div>
  )
}

export default FeaturedRelease
