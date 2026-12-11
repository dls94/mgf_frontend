import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { newsApi } from '../../../services/api/admin'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { emptyToNull, hasErrors, isUrl } from '../../validation'
import type { FormErrors } from '../../validation'

interface NewsForm {
  title: string
  content: string
  cover_image_url: string
  link_url: string
}

const EMPTY: NewsForm = { title: '', content: '', cover_image_url: '', link_url: '' }

function validate(form: NewsForm): FormErrors<NewsForm> {
  const errors: FormErrors<NewsForm> = {}
  if (!form.title.trim()) errors.title = 'Le titre est obligatoire.'
  else if (form.title.length > 200) errors.title = '200 caractères maximum.'
  if (!form.content.trim()) errors.content = 'Le texte est obligatoire.'
  if (form.cover_image_url.trim() && !isUrl(form.cover_image_url))
    errors.cover_image_url = 'Lien invalide (https://…).'
  if (form.link_url.trim() && !isUrl(form.link_url))
    errors.link_url = 'Lien invalide (https://…).'
  return errors
}

function NewsFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<NewsForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<NewsForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    newsApi
      .get(id)
      .then((news) =>
        setForm({
          title: news.title,
          content: news.content,
          cover_image_url: news.cover_image_url ?? '',
          link_url: news.link_url ?? '',
        }),
      )
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const bind = (field: keyof NewsForm) => ({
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
      title: form.title.trim(),
      content: form.content.trim(),
      cover_image_url: emptyToNull(form.cover_image_url),
      link_url: emptyToNull(form.link_url),
    }

    setSaving(true)
    try {
      if (id) {
        await newsApi.update(id, payload)
      } else {
        await newsApi.create(payload)
      }
      navigate('/admin/news')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? 'Modifier l’actualité' : 'Nouvelle actualité'}</h1>
        <Link to="/admin/news">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Titre" error={errors.title}>
            <input type="text" maxLength={200} {...bind('title')} />
          </Field>
          <Field label="Texte" error={errors.content}>
            <textarea rows={10} {...bind('content')} />
          </Field>
          <Field label="Image (URL)" error={errors.cover_image_url}>
            <input type="url" {...bind('cover_image_url')} />
          </Field>
          <Field label="Lien (URL)" error={errors.link_url}>
            <input type="url" placeholder="https://www.youtube.com/…" {...bind('link_url')} />
          </Field>
          <p className="admin-muted">
            Si un lien est renseigné, l’actu devient cliquable sur le site (ouverture dans un nouvel
            onglet).
          </p>
          <p className="admin-muted">
            Une nouvelle actualité est enregistrée en brouillon : publiez-la depuis la liste.
          </p>
          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              {id ? 'Enregistrer' : 'Créer l’actualité'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default NewsFormPage
