import type { Event, EventType } from '../../../types/event'
import { formatEventDateTime } from '../../../utils/format'
import './EventCard.css'

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  CONCERT: 'Concert',
  FESTIVAL: 'Festival',
  RELEASE_PARTY: 'Release party',
  NEWS: 'Annonce',
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

type EventCardProps = {
  event: Event
}

function EventCard({ event }: EventCardProps) {
  const [, month, day] = event.event_date.slice(0, 10).split('-')
  const place = [event.venue_name, event.city].filter(Boolean).join(', ')

  return (
    <article className="event-card">
      <div className="event-card__date" aria-hidden="true">
        <span className="event-card__day">{day}</span>
        <span className="event-card__month">{MONTHS[Number(month) - 1]}</span>
      </div>

      <div className="event-card__body">
        <p className="event-card__type">{EVENT_TYPE_LABELS[event.event_type]}</p>
        <h2 className="event-card__title">{event.title}</h2>
        <time className="event-card__when" dateTime={event.event_date}>
          {formatEventDateTime(event.event_date)}
        </time>
        {place && <p className="event-card__place">{place}</p>}
        {event.description && <p className="event-card__description">{event.description}</p>}

        {event.ticket_url && (
          <a className="button-gold event-card__tickets" href={event.ticket_url} target="_blank" rel="noreferrer">
            Billetterie
          </a>
        )}
      </div>

      {event.cover_image_url && (
        <img className="event-card__cover" src={event.cover_image_url} alt={event.title} loading="lazy" />
      )}
    </article>
  )
}

export default EventCard
