import { useState } from 'react'
import { Link } from 'react-router-dom'

import { eventsApi } from '../../../services/api/admin'
import type { Event } from '../../../types/event'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import StatusBadge from '../../components/StatusBadge'
import { errorMessage } from '../../../utils/errors'
import { EVENT_TYPE_LABELS, formatDateTime } from '../../format'
import { useAsync } from '../../../hooks/useAsync'

function place(event: Event): string {
  return [event.venue_name, event.city].filter(Boolean).join(', ') || '—'
}

function EventListPage() {
  const { data, error, loading, setData } = useAsync(eventsApi.list)
  const [actionError, setActionError] = useState<string | null>(null)

  async function run(action: () => Promise<Event>) {
    setActionError(null)
    try {
      const updated = await action()
      setData((data ?? []).map((event) => (event.id === updated.id ? updated : event)))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  async function remove(id: string) {
    setActionError(null)
    try {
      await eventsApi.remove(id)
      setData((data ?? []).filter((event) => event.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  const now = new Date()
  const sorted = [...(data ?? [])].sort((a, b) => a.event_date.localeCompare(b.event_date))
  const groups = [
    { title: 'À venir', events: sorted.filter((e) => new Date(e.event_date) >= now) },
    { title: 'Passés', events: sorted.filter((e) => new Date(e.event_date) < now).reverse() },
  ]

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Événements</h1>
        <Link to="/admin/events/new" className="admin-button admin-button--primary">
          Nouvel événement
        </Link>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}
      {data && data.length === 0 && <p className="admin-muted">Aucun événement pour l’instant.</p>}

      {data &&
        data.length > 0 &&
        groups.map((group) => (
          <section key={group.title} aria-label={group.title} className="admin-group">
            <h2>{group.title}</h2>
            {group.events.length === 0 ? (
              <p className="admin-muted">Aucun.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Titre</th>
                    <th scope="col">Date</th>
                    <th scope="col">Type</th>
                    <th scope="col">Lieu</th>
                    <th scope="col">Statut</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {group.events.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <Link to={`/admin/events/${event.id}`}>{event.title}</Link>
                      </td>
                      <td>{formatDateTime(event.event_date)}</td>
                      <td>{EVENT_TYPE_LABELS[event.event_type]}</td>
                      <td>{place(event)}</td>
                      <td>
                        <StatusBadge published={event.is_published} />
                      </td>
                      <td className="admin-table__actions">
                        {event.is_published ? (
                          <button type="button" className="admin-button" onClick={() => run(() => eventsApi.unpublish(event.id))}>
                            Dépublier
                          </button>
                        ) : (
                          <button type="button" className="admin-button" onClick={() => run(() => eventsApi.publish(event.id))}>
                            Publier
                          </button>
                        )}
                        <ConfirmButton
                          label="Supprimer"
                          question={`Supprimer ${event.title} ?`}
                          onConfirm={() => remove(event.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
    </section>
  )
}

export default EventListPage
