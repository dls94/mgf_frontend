import { Link } from 'react-router-dom'

import {
  artistsApi,
  eventsApi,
  messagesApi,
  newsApi,
  releasesApi,
} from '../../services/api/admin'
import { useAuth } from '../../auth/AuthContext'
import { ErrorBanner, Loading } from '../components/Feedback'
import { formatDateTime } from '../format'
import { useAsync } from '../../hooks/useAsync'

async function loadDashboard(isAdmin: boolean) {
  const [artists, releases, events, news, messages, featured] = await Promise.all([
    artistsApi.list(),
    releasesApi.list(),
    eventsApi.list(),
    newsApi.list(),
    // Messages de contact : réservés aux administrateurs.
    isAdmin ? messagesApi.list() : null,
    releasesApi.getFeatured(),
  ])
  return { artists, releases, events, news, messages, featured }
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`
}

function DashboardPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const { data, error, loading } = useAsync(() => loadDashboard(isAdmin))

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Tableau de bord</h1>
      </header>

      <ErrorBanner message={error} />
      {loading && <Loading />}

      {data && (
        <>
          <div className="admin-stats">
            <Link to="/admin/artists" className="admin-stat">
              <span className="admin-stat__value">{data.artists.length}</span>
              <span className="admin-stat__label">Artistes</span>
            </Link>
            <Link to="/admin/releases" className="admin-stat">
              <span className="admin-stat__value">{data.releases.length}</span>
              <span className="admin-stat__label">Sorties</span>
              <span className="admin-stat__detail">
                {plural(data.releases.filter((r) => !r.is_published).length, 'brouillon')}
              </span>
            </Link>
            <Link to="/admin/events" className="admin-stat">
              <span className="admin-stat__value">{data.events.length}</span>
              <span className="admin-stat__label">Événements</span>
              <span className="admin-stat__detail">
                {data.events.filter((e) => new Date(e.event_date) > new Date()).length} à venir
              </span>
            </Link>
            <Link to="/admin/news" className="admin-stat">
              <span className="admin-stat__value">{data.news.length}</span>
              <span className="admin-stat__label">Actualités</span>
              <span className="admin-stat__detail">
                {plural(data.news.filter((n) => !n.is_published).length, 'brouillon')}
              </span>
            </Link>
            {data.messages && (
              <Link to="/admin/messages" className="admin-stat">
                <span className="admin-stat__value">{data.messages.length}</span>
                <span className="admin-stat__label">Messages</span>
                <span className="admin-stat__detail">
                  {data.messages.filter((m) => !m.is_read).length} non lu
                  {data.messages.filter((m) => !m.is_read).length > 1 ? 's' : ''}
                </span>
              </Link>
            )}
          </div>

          <div className="admin-panels">
            <section className="admin-panel">
              <h2>À la une</h2>
              {data.featured ? (
                <p>
                  <Link to={`/admin/releases/${data.featured.id}`}>{data.featured.title}</Link>
                </p>
              ) : (
                <p className="admin-muted">
                  Aucune sortie à la une. Choisissez-en une dans <Link to="/admin/releases">Sorties</Link>.
                </p>
              )}
            </section>

            {data.messages && (
              <section className="admin-panel">
                <h2>Derniers messages</h2>
                {data.messages.length === 0 ? (
                  <p className="admin-muted">Aucun message.</p>
                ) : (
                  <ul className="admin-list">
                    {[...data.messages]
                      .sort((a, b) => b.created_at.localeCompare(a.created_at))
                      .slice(0, 5)
                      .map((message) => (
                        <li key={message.id} className={message.is_read ? '' : 'admin-list__unread'}>
                          <Link to={`/admin/messages/${message.id}`}>{message.name}</Link>
                          <span>{message.subject ?? 'Sans objet'}</span>
                          <span className="admin-muted">{formatDateTime(message.created_at)}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default DashboardPage
