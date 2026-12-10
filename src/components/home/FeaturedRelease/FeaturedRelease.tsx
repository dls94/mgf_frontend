import { Link } from 'react-router-dom'

import type { Artist } from '../../../types/artist'
import type { Release } from '../../../types/release'
import { RELEASE_TYPE_LABELS, truncate } from '../../../utils/format'
import { listenUrl } from '../../../utils/release'

interface FeaturedReleaseProps {
  release: Release
  artist: Artist | null
}

function FeaturedRelease({ release, artist }: FeaturedReleaseProps) {
  const detailUrl = `/releases/${release.id}`
  const listen = listenUrl(release)

  return (
    <div className="featured">
      <Link className="featured__cover" to={detailUrl} tabIndex={-1}>
        {release.cover_url ? (
          <img src={release.cover_url} alt={`Pochette de ${release.title}`} />
        ) : (
          <div className="release-card__placeholder">
            <span>{release.title}</span>
          </div>
        )}
      </Link>

      <div className="featured__info">
        <p className="featured__type">{RELEASE_TYPE_LABELS[release.release_type]}</p>
        <h3 className="featured__title">
          <Link to={detailUrl}>{release.title}</Link>
        </h3>
        {artist && (
          <p className="featured__artist">
            <Link to={`/artists/${artist.id}`}>{artist.name}</Link>
          </p>
        )}

        <div className="featured__actions">
          {listen && (
            <a className="button-gold" href={listen} target="_blank" rel="noreferrer">
              Écouter
            </a>
          )}
          <Link className={listen ? 'button-outline' : 'button-gold'} to={detailUrl}>
            Voir la sortie
          </Link>
        </div>
      </div>

      {artist?.bio && <p className="featured__bio">{truncate(artist.bio, 220)}</p>}
    </div>
  )
}

export default FeaturedRelease
