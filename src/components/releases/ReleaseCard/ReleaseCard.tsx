import { Link } from 'react-router-dom'

import type { Release } from '../../../types/release'
import { RELEASE_TYPE_LABELS } from '../../../utils/format'
import { listenUrl } from '../../../utils/release'
import './ReleaseCard.css'

type ReleaseCardProps = {
  release: Release
  artistName?: string | null
}

function ReleaseCard({ release, artistName }: ReleaseCardProps) {
  const year = release.release_date.slice(0, 4)
  const listen = listenUrl(release)

  return (
    <article className="release-card">
      <div className="release-card__cover">
        {release.cover_url ? (
          <img src={release.cover_url} alt={`Pochette de ${release.title}`} loading="lazy" />
        ) : (
          <div className="release-card__placeholder" aria-hidden="true">
            <span>{release.title}</span>
          </div>
        )}
      </div>

      <div className="release-card__body">
        <h3 className="release-card__title">
          {/* Le lien couvre toute la carte (voir ::after dans le CSS). */}
          <Link className="release-card__link" to={`/releases/${release.id}`}>
            {release.title}
          </Link>
        </h3>
        {artistName && <p className="release-card__artist">{artistName}</p>}
        <p className="release-card__meta">
          {RELEASE_TYPE_LABELS[release.release_type]} · {year}
        </p>

        {listen && (
          <a
            className="release-card__listen"
            href={listen}
            target="_blank"
            rel="noreferrer"
            aria-label={`Écouter ${release.title}`}
          >
            Écouter
          </a>
        )}
      </div>
    </article>
  )
}

export default ReleaseCard
