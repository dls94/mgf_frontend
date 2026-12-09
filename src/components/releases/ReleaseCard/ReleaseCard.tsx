import type { Release } from '../../../types/release'
import { RELEASE_TYPE_LABELS } from '../../../utils/format'
import './ReleaseCard.css'

type ReleaseCardProps = {
  release: Release
  artistName?: string | null
}

function ReleaseCard({ release, artistName }: ReleaseCardProps) {
  const year = release.release_date.slice(0, 4)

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
        <h3 className="release-card__title">{release.title}</h3>
        {artistName && <p className="release-card__artist">{artistName}</p>}
        <p className="release-card__meta">
          {RELEASE_TYPE_LABELS[release.release_type]} · {year}
        </p>

        {release.spotify_url && (
          <a
            className="release-card__listen"
            href={release.spotify_url}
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
