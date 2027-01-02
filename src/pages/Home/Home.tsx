import { Link } from 'react-router-dom'

import FeaturedRelease from '../../components/home/FeaturedRelease/FeaturedRelease'
import Hero from '../../components/home/Hero/Hero'
import LatestMoment from '../../components/home/LatestMoment/LatestMoment'
import ReleaseCard from '../../components/releases/ReleaseCard/ReleaseCard'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getArtists } from '../../services/api/artists'
import { getUpcomingEvents } from '../../services/api/events'
import { getPublishedMoments } from '../../services/api/moments'
import { getPublishedNews } from '../../services/api/news'
import { getFeaturedRelease, getReleases } from '../../services/api/releases'
import { formatShortDate, newestFirst } from '../../utils/format'
import { latestPublished } from '../../utils/moment'
import './Home.css'

const CATALOGUE_SIZE = 8
const AGENDA_SIZE = 4
const NEWS_SIZE = 3

function Home() {
  const artists = useAsync(getArtists)
  const featured = useAsync(getFeaturedRelease)
  const releases = useAsync(getReleases)
  const events = useAsync(getUpcomingEvents)
  const news = useAsync(getPublishedNews)
  const moments = useAsync(getPublishedMoments)

  const artistById = (id: string | null) =>
    (id && artists.data?.find((artist) => artist.id === id)) || null

  const catalogue = newestFirst(releases.data ?? []).slice(0, CATALOGUE_SIZE)
  const agenda = (events.data ?? []).slice(0, AGENDA_SIZE)
  const latestMoment = latestPublished(moments.data ?? [])
  const latestNews = (news.data ?? []).slice(0, NEWS_SIZE)

  return (
    <>
      <Hero />

      <section className="home-section" aria-labelledby="featured-heading">
        <div className="home-section__inner">
          <h2 id="featured-heading" className="home-section__title">
            À la une
          </h2>
          {featured.data && <p className="home-section__eyebrow">Nouvelle sortie</p>}

          <LoadState
            loading={featured.loading}
            error={featured.error}
            isEmpty={!featured.data}
            emptyMessage="Aucune sortie à la une pour le moment. Revenez bientôt !"
            errorMessage="Impossible de charger la sortie à la une."
            onRetry={featured.reload}
          >
            {featured.data && (
              <FeaturedRelease
                release={featured.data}
                artist={artistById(featured.data.artist_id)}
              />
            )}
          </LoadState>
        </div>
      </section>

      {/* Bloc secondaire : masqué tant qu'il n'y a pas de passage à montrer. */}
      {latestMoment && <LatestMoment moment={latestMoment} />}

      <section
        className="home-section home-section--navy"
        aria-labelledby="catalogue-heading"
      >
        <div className="home-section__inner">
          <div className="home-section__header">
            <h2 id="catalogue-heading" className="home-section__title">
              Notre catalogue
            </h2>
            <Link className="home-section__more" to="/releases">
              Tout le catalogue
            </Link>
          </div>

          <LoadState
            loading={releases.loading}
            error={releases.error}
            isEmpty={catalogue.length === 0}
            emptyMessage="Le catalogue arrive bientôt."
            errorMessage="Impossible de charger le catalogue pour le moment."
            onRetry={releases.reload}
          >
            <div className="catalogue-grid">
              {catalogue.map((release) => (
                <ReleaseCard
                  key={release.id}
                  release={release}
                  artistName={artistById(release.artist_id)?.name}
                />
              ))}
            </div>
          </LoadState>
        </div>
      </section>

      <section className="home-section" aria-labelledby="agenda-heading">
        <div className="home-section__inner">
          <h2 id="agenda-heading" className="home-section__title">
            Concerts &amp; Événements
          </h2>

          <div className="agenda">
            <div className="agenda__column">
              <h3 className="agenda__title">Prochaines dates</h3>
              <LoadState
                loading={events.loading}
                error={events.error}
                isEmpty={agenda.length === 0}
                emptyMessage="Aucun concert annoncé pour le moment."
                errorMessage="Impossible de charger les concerts."
                onRetry={events.reload}
              >
                <ul className="agenda__list">
                  {agenda.map((event) => (
                    <li key={event.id}>
                      <time dateTime={event.event_date}>{formatShortDate(event.event_date)}</time>
                      <span className="agenda__place">
                        {[event.venue_name ?? event.title, event.city].filter(Boolean).join(', ')}
                      </span>
                      {event.ticket_url && (
                        <a href={event.ticket_url} target="_blank" rel="noreferrer">
                          Billets
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </LoadState>
              <Link className="agenda__more" to="/events">
                Tous les concerts
              </Link>
            </div>

            <div className="agenda__column">
              <h3 className="agenda__title">Actus du label</h3>
              <LoadState
                loading={news.loading}
                error={news.error}
                isEmpty={latestNews.length === 0}
                emptyMessage="Pas encore d’actualité, restez à l’écoute."
                errorMessage="Impossible de charger les actualités."
                onRetry={news.reload}
              >
                <ul className="agenda__list agenda__list--news">
                  {latestNews.map((item) => (
                    <li key={item.id}>
                      {item.link_url ? (
                        <a
                          className="agenda__news-title agenda__news-link"
                          href={item.link_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.title}
                          <span aria-hidden="true"> ↗</span>
                        </a>
                      ) : (
                        <span className="agenda__news-title">{item.title}</span>
                      )}
                      {item.published_at && (
                        <time dateTime={item.published_at}>
                          {formatShortDate(item.published_at)}
                        </time>
                      )}
                    </li>
                  ))}
                </ul>
              </LoadState>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
