import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { eventsApi } from '../../../services/api/admin'
import type { EventPayload } from '../../../services/api/admin'
import type { EventType } from '../../../types/event'
import ArtistSelect from '../../components/ArtistSelect'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { EVENT_TYPE_LABELS, fromDateTimeLocal, toDateTimeLocal } from '../../format'
import { useArtists } from '../../useArtistNames'
import { emptyToNull, hasErrors, isUrl } from '../../validation'
import type { FormErrors } from '../../validation'

interface EventForm {
  title: string
  description: string
  event_type: EventType
  event_date: string
  artist_id: string
  venue_name: string
  city: string
  ticket_url: string
  cover_image_url: string
}

const EMPTY: EventForm = {
  title: '',
  description: '',
  event_type: 'CONCERT',
  event_date: '',
  artist_id: '',
  venue_name: '',
  city: '',
  ticket_url: '',
  cover_image_url: '',
}

function validate(form: EventForm): FormErrors<EventForm> {
  const errors: FormErrors<EventForm> = {}
  if (!form.title.trim()) errors.title = 'Le titre est obligatoire.'
  if (!form.description.trim()) errors.description = 'La description est obligatoire.'
  if (!form.event_date) errors.event_date = 'La date est obligatoire.'
  for (const field of ['ticket_url', 'cover_image_url'] as const) {
    if (form[field].trim() && !isUrl(form[field])) errors[field] = 'Lien invalide (https://…).'
  }
  return errors
}

function toPayload(form: EventForm): EventPayload {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    event_type: form.event_type,
    event_date: fromDateTimeLocal(form.event_date),
    artist_id: form.artist_id || null,
    venue_name: emptyToNull(form.venue_name),
    city: emptyToNull(form.city),
    ticket_url: emptyToNull(form.ticket_url),
    cover_image_url: emptyToNull(form.cover_image_url),
  }
}

function EventFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { artists } = useArtists()
  const [form, setForm] = useState<EventForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<EventForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    eventsApi
      .get(id)
      .then((event) =>
        setForm({
          title: event.title,
          description: event.description,
          event_type: event.event_type,
          event_date: toDateTimeLocal(event.event_date),
          artist_id: event.artist_id ?? '',
          venue_name: event.venue_name ?? '',
          city: event.city ?? '',
          ticket_url: event.ticket_url ?? '',
          cover_image_url: event.cover_image_url ?? '',
        }),
      )
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const bind = (field: keyof EventForm) => ({
    value: form[field],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }),
  })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    setApiError(null)
    if (hasErrors(nextErrors)) return

    setSaving(true)
    try {
      if (id) {
        await eventsApi.update(id, toPayload(form))
      } else {
        await eventsApi.create(toPayload(form))
      }
      navigate('/admin/events')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? 'Modifier l’événement' : 'Nouvel événement'}</h1>
        <Link to="/admin/events">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Titre" error={errors.title}>
            <input type="text" {...bind('title')} />
          </Field>
          <Field label="Type">
            <select {...bind('event_type')}>
              {Object.entries(EVENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date et heure" error={errors.event_date} hint="Heure locale de votre ordinateur.">
            <input type="datetime-local" {...bind('event_date')} />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea rows={5} {...bind('description')} />
          </Field>
          <Field label="Artiste">
            <ArtistSelect
              artists={artists}
              value={form.artist_id}
              onChange={(value) => setForm({ ...form, artist_id: value })}
            />
          </Field>
          <Field label="Salle">
            <input type="text" {...bind('venue_name')} />
          </Field>
          <Field label="Ville">
            <input type="text" {...bind('city')} />
          </Field>
          <Field label="Billetterie (URL)" error={errors.ticket_url}>
            <input type="url" {...bind('ticket_url')} />
          </Field>
          <Field label="Visuel (URL)" error={errors.cover_image_url}>
            <input type="url" {...bind('cover_image_url')} />
          </Field>

          <p className="admin-muted">
            Un nouvel événement est enregistré en brouillon : publiez-le depuis la liste.
          </p>
          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              {id ? 'Enregistrer' : 'Créer l’événement'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default EventFormPage
