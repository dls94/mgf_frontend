import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { momentsApi } from '../../../services/api/admin'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { emptyToNull, hasErrors, isYoutubeUrl } from '../../validation'
import type { FormErrors } from '../../validation'

interface MomentForm {
  guest_name: string
  youtube_url: string
  title: string
  description: string
  recorded_on: string
}

const EMPTY: MomentForm = { guest_name: '', youtube_url: '', title: '', description: '', recorded_on: '' }

function validate(form: MomentForm): FormErrors<MomentForm> {
  const errors: FormErrors<MomentForm> = {}
  if (!form.guest_name.trim()) errors.guest_name = 'Le nom de l’artiste est obligatoire.'
  else if (form.guest_name.length > 200) errors.guest_name = '200 caractères maximum.'
  if (!form.youtube_url.trim()) errors.youtube_url = 'Le lien YouTube est obligatoire.'
  else if (!isYoutubeUrl(form.youtube_url)) errors.youtube_url = 'Ce n’est pas un lien YouTube.'
  if (form.title.length > 200) errors.title = '200 caractères maximum.'
  return errors
}

function MomentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<MomentForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<MomentForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    momentsApi
      .get(id)
      .then((m) =>
        setForm({
          guest_name: m.guest_name,
          youtube_url: m.youtube_url,
          title: m.title ?? '',
          description: m.description ?? '',
          recorded_on: m.recorded_on ?? '',
        }),
      )
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const bind = (field: keyof MomentForm) => ({
    value: form[field],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }),
  })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    setApiError(null)
    if (hasErrors(nextErrors)) return

    const payload = {
      guest_name: form.guest_name.trim(),
      youtube_url: form.youtube_url.trim(),
      title: emptyToNull(form.title),
      description: emptyToNull(form.description),
      recorded_on: emptyToNull(form.recorded_on),
    }

    setSaving(true)
    try {
      if (id) {
        await momentsApi.update(id, payload)
      } else {
        await momentsApi.create(payload)
      }
      navigate('/admin/moments')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? 'Modifier le passage' : 'Nouveau passage'}</h1>
        <Link to="/admin/moments">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Artiste invité" error={errors.guest_name}>
            <input type="text" maxLength={200} {...bind('guest_name')} />
          </Field>
          <Field
            label="Lien YouTube"
            error={errors.youtube_url}
            hint="La miniature de la vidéo est récupérée automatiquement."
          >
            <input type="url" placeholder="https://www.youtube.com/watch?v=…" {...bind('youtube_url')} />
          </Field>
          <Field label="Titre (facultatif)" error={errors.title} hint="Ex. titre du morceau ou de la session.">
            <input type="text" maxLength={200} {...bind('title')} />
          </Field>
          <Field label="Date du passage (facultatif)" error={errors.recorded_on}>
            <input type="date" {...bind('recorded_on')} />
          </Field>
          <Field label="Description (facultatif)" error={errors.description}>
            <textarea rows={4} maxLength={5000} {...bind('description')} />
          </Field>
          <p className="admin-muted">
            Un nouveau passage est enregistré en brouillon : publiez-le depuis la liste.
          </p>
          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              {id ? 'Enregistrer' : 'Ajouter le passage'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default MomentFormPage
