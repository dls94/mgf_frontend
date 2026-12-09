import EventCard from '../../components/events/EventCard/EventCard'
import PageHeader from '../../components/layout/PageHeader/PageHeader'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getUpcomingEvents } from '../../services/api/events'
import '../pages.css'

function Events() {
  const events = useAsync(getUpcomingEvents)
  const list = events.data ?? []

  return (
    <>
      <PageHeader title="Concerts & Événements">Retrouvez nos artistes sur scène.</PageHeader>

      <section className="page-content page-content--narrow" aria-label="Agenda des événements">
        <LoadState
          loading={events.loading}
          error={events.error}
          isEmpty={list.length === 0}
          emptyMessage="Aucun concert annoncé pour le moment. Restez à l’écoute !"
          errorMessage="Impossible de charger les concerts pour le moment."
          onRetry={events.reload}
        >
          <div>
            {list.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </LoadState>
      </section>
    </>
  )
}

export default Events
