import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { artistsApi } from '../../../services/api/admin'
import type { ArtistPayload } from '../../../services/api/admin'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { emptyToNull, hasErrors, isUrl } from '../../validation'
import type { FormErrors } from '../../validation'

interface ArtistForm {
  name: string
  bio: string
  spotify_url: string
  instagram_url: string
  picture_url: string
  is_former: boolean
}

const EMPTY: ArtistForm = { name: '', bio: '', spotify_url: '', instagram_url: '', picture_url: '', is_former: false }

const URL_FIELDS = ['spotify_url', 'instagram_url', 'picture_url'] as const

function validate(form: ArtistForm): FormErrors<ArtistForm> {
  const errors: FormErrors<ArtistForm> = {}

  if (!form.name.trim()) {
    errors.name = 'Le nom est obligatoire.'
  }

  for (const field of URL_FIELDS) {
    if (form[field].trim() && !isUrl(form[field])) {
      errors[field] = 'Lien invalide (https://…).'
    }
  }

  return errors
}

function toPayload(form: ArtistForm): ArtistPayload {
  return {
    name: form.name.trim(),
    bio: emptyToNull(form.bio),
    spotify_url: emptyToNull(form.spotify_url),
    instagram_url: emptyToNull(form.instagram_url),
    picture_url: emptyToNull(form.picture_url),
    is_former: form.is_former,
  }
}

function ArtistFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<ArtistForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<ArtistForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    artistsApi
      .get(id)
      .then((artist) =>
        setForm({
          name: artist.name,
          bio: artist.bio ?? '',
          spotify_url: artist.spotify_url ?? '',
          instagram_url: artist.instagram_url ?? '',
          picture_url: artist.picture_url ?? '',
          is_former: artist.is_former ?? false,
        }),
      )
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const bind = (field: Exclude<keyof ArtistForm, 'is_former'>) => ({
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
        await artistsApi.update(id, toPayload(form))
      } else {
        await artistsApi.create(toPayload(form))
      }
      navigate('/admin/artists')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? 'Modifier l’artiste' : 'Nouvel artiste'}</h1>
        <Link to="/admin/artists">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Nom" error={errors.name}>
            <input type="text" {...bind('name')} />
          </Field>
          <Field label="Biographie">
            <textarea rows={5} {...bind('bio')} />
          </Field>
          <Field label="Photo (URL)" error={errors.picture_url}>
            <input type="url" {...bind('picture_url')} />
          </Field>
          <Field label="Lien Spotify" error={errors.spotify_url}>
            <input type="url" {...bind('spotify_url')} />
          </Field>
          <Field label="Instagram" error={errors.instagram_url}>
            <input type="url" {...bind('instagram_url')} />
          </Field>
          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.is_former}
              onChange={(e) => setForm({ ...form, is_former: e.target.checked })}
            />
            Ancien artiste (masqué de la page Artistes, ses sorties restent au catalogue)
          </label>

          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              {id ? 'Enregistrer' : 'Créer l’artiste'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default ArtistFormPage
