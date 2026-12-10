import { Link, useParams } from 'react-router-dom'

import PageHeader from '../../components/layout/PageHeader/PageHeader'
import ReleaseCard from '../../components/releases/ReleaseCard/ReleaseCard'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getArtist } from '../../services/api/artists'
import { ApiError } from '../../services/api/client'
import { getReleases } from '../../services/api/releases'
import type { Artist } from '../../types/artist'
import type { Release } from '../../types/release'
import { newestFirst } from '../../utils/format'
import '../detail.css'
import '../pages.css'

interface ArtistPageData {
  artist: Artist
  releases: Release[]
}

/** null quand l'artiste n'existe pas (404 de l'API). */
async function loadArtist(id: string): Promise<ArtistPageData | null> {
  let artist: Artist
  try {
    artist = await getArtist(id)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }

  const releases = await getReleases().catch(() => [])
  return { artist, releases: newestFirst(releases.filter((release) => release.artist_id === id)) }
}

function ArtistDetail() {
  const { id = '' } = useParams()
  return <ArtistDetailContent key={id} id={id} />
}

function ArtistDetailContent({ id }: { id: string }) {
  const page = useAsync(() => loadArtist(id))

  if (!page.loading && !page.error && page.data === null) {
    return (
      <>
        <PageHeader title="Artiste introuvable">Cet artiste n’est pas (ou plus) présenté ici.</PageHeader>
        <div className="page-content">
          <Link className="button-gold" to="/artists">
            Tous les artistes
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
      errorMessage="Impossible de charger cet artiste pour le moment."
      onRetry={page.reload}
    >
      {page.data && <ArtistView {...page.data} />}
    </LoadState>
  )
}

function ArtistView({ artist, releases }: ArtistPageData) {
  return (
    <>
      <section className="detail-hero">
        <div className="detail-hero__inner">
          <Link className="detail-hero__back" to="/artists">
            ← Tous les artistes
          </Link>

          <div className="detail-hero__grid">
            <div className="detail-hero__cover detail-hero__cover--portrait">
              {artist.picture_url ? (
                <img src={artist.picture_url} alt={artist.name} />
              ) : (
                <span className="detail-hero__initial" aria-hidden="true">
                  {artist.name.charAt(0)}
                </span>
              )}
            </div>

            <div className="detail-hero__info">
              {artist.is_former && <p className="detail-hero__eyebrow">Ancien artiste du label</p>}
              <h1 className="detail-hero__title">{artist.name}</h1>
              {artist.bio && <p className="detail-hero__bio">{artist.bio}</p>}

              {(artist.spotify_url || artist.instagram_url) && (
                <ul className="listen-links listen-links--inline" aria-label="Suivre l’artiste">
                  {artist.spotify_url && (
                    <li>
                      <a className="listen-links__item" href={artist.spotify_url} target="_blank" rel="noreferrer">
                        Spotify
                      </a>
                    </li>
                  )}
                  {artist.instagram_url && (
                    <li>
                      <a className="listen-links__item" href={artist.instagram_url} target="_blank" rel="noreferrer">
                        Instagram
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {releases.length > 0 && (
        <section className="page-content" aria-labelledby="artist-releases-heading">
          <h2 id="artist-releases-heading" className="detail-section__title">
            Sorties
          </h2>
          <div className="page-grid">
            {releases.map((release) => (
              <ReleaseCard key={release.id} release={release} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

export default ArtistDetail
