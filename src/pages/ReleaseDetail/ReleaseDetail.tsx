import { Link, useParams } from 'react-router-dom'

import PageHeader from '../../components/layout/PageHeader/PageHeader'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getArtist } from '../../services/api/artists'
import { ApiError } from '../../services/api/client'
import { getRelease } from '../../services/api/releases'
import type { Artist } from '../../types/artist'
import type { Release } from '../../types/release'
import { formatLongDate, RELEASE_TYPE_LABELS } from '../../utils/format'
import { formatDuration } from '../../utils/release'
import '../detail.css'

interface ReleasePageData {
  release: Release
  artist: Artist | null
}

/** null quand la sortie n'existe pas ou n'est pas publiée (404 de l'API). */
async function loadRelease(id: string): Promise<ReleasePageData | null> {
  let release: Release
  try {
    release = await getRelease(id)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }

  // Sans artiste, la sortie reste affichable.
  const artist = release.artist_id ? await getArtist(release.artist_id).catch(() => null) : null
  return { release, artist }
}

function ReleaseDetail() {
  const { id = '' } = useParams()
  // La clé recharge la page quand on passe d'une sortie à une autre.
  return <ReleaseDetailContent key={id} id={id} />
}

function ReleaseDetailContent({ id }: { id: string }) {
  const page = useAsync(() => loadRelease(id))

  if (!page.loading && !page.error && page.data === null) {
    return (
      <>
        <PageHeader title="Sortie introuvable">
          Cette sortie n’existe pas ou n’est pas encore disponible.
        </PageHeader>
        <div className="page-content">
          <Link className="button-gold" to="/releases">
            Toutes les sorties
          </Link>
        </div>
      </>
    )
  }

  return (
    <LoadState
      loading={page.loading}
      error={page.error}
      isEmpty={false}
      emptyMessage=""
      errorMessage="Impossible de charger cette sortie pour le moment."
      onRetry={page.reload}
    >
      {page.data && <ReleaseView release={page.data.release} artist={page.data.artist} />}
    </LoadState>
  )
}

function ReleaseView({ release, artist }: ReleasePageData) {
  const links = [
    release.smart_link_url && { href: release.smart_link_url, label: 'Toutes les plateformes' },
    release.spotify_url && { href: release.spotify_url, label: 'Spotify' },
  ].filter((link): link is { href: string; label: string } => Boolean(link))
  const tracks = release.tracks ?? []

  return (
    <>
      <section className="detail-hero">
        <div className="detail-hero__inner">
          <Link className="detail-hero__back" to="/releases">
            ← Toutes les sorties
          </Link>

          <div className="detail-hero__grid">
            <div className="detail-hero__cover">
              {release.cover_url ? (
                <img src={release.cover_url} alt={`Pochette de ${release.title}`} />
              ) : (
                <div className="release-card__placeholder" aria-hidden="true">
                  <span>{release.title}</span>
                </div>
              )}
            </div>

            <div className="detail-hero__info">
              <p className="detail-hero__eyebrow">{RELEASE_TYPE_LABELS[release.release_type]}</p>
              <h1 className="detail-hero__title">{release.title}</h1>
              {artist && (
                <p className="detail-hero__subtitle">
                  <Link to={`/artists/${artist.id}`}>{artist.name}</Link>
                </p>
              )}
              <p className="detail-hero__meta">
                Sortie le <time dateTime={release.release_date}>{formatLongDate(release.release_date)}</time>
              </p>

              {links.length > 0 && (
                <ul className="listen-links" aria-label="Écouter">
                  {links.map((link, index) => (
                    <li key={link.href}>
                      <a
                        className={`listen-links__item${index === 0 ? ' listen-links__item--primary' : ''}`}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>{link.label}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {tracks.length > 0 && (
        <section className="page-content page-content--narrow" aria-labelledby="tracklist-heading">
          <h2 id="tracklist-heading" className="detail-section__title">
            Titres
          </h2>
          <ol className="tracklist" aria-label="Titres">
            {tracks.map((track) => (
              <li key={track.track_number} className="tracklist__item">
                <span className="tracklist__number">{track.track_number}</span>
                <span className="tracklist__title">{track.title}</span>
                <span className="tracklist__duration">{formatDuration(track.duration_seconds)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  )
}

export default ReleaseDetail
