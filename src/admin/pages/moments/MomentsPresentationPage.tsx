import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { MOMENTS_DEFAULT_BODY, MOMENTS_PAGE_SLUG, MOMENTS_TITLE } from '../../../config/moments'
import { pagesApi } from '../../../services/api/admin'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'

/** Texte de présentation affiché en haut de la page publique Magnify Moment. */
function MomentsPresentationPage() {
  const [title, setTitle] = useState(MOMENTS_TITLE)
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [titleError, setTitleError] = useState<string | undefined>()
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    pagesApi
      .get(MOMENTS_PAGE_SLUG)
      .then((page) => {
        setTitle(page?.title ?? MOMENTS_TITLE)
        setBody(page?.body ?? MOMENTS_DEFAULT_BODY)
      })
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaved(false)
    setApiError(null)
    if (!title.trim()) {
      setTitleError('Le titre est obligatoire.')
      return
    }
    setTitleError(undefined)

    setSaving(true)
    try {
      await pagesApi.save(MOMENTS_PAGE_SLUG, { title: title.trim(), body: body.trim() })
      setSaved(true)
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Présentation Magnify Moment</h1>
        <Link to="/admin/moments">Retour aux passages</Link>
      </header>

      <ErrorBanner message={apiError} />
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Titre de la page" error={titleError}>
            <input type="text" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field
            label="Texte de présentation"
            hint="Laissez une ligne vide entre deux paragraphes."
          >
            <textarea rows={14} maxLength={20000} value={body} onChange={(e) => setBody(e.target.value)} />
          </Field>
          {saved && (
            <p className="admin-muted" role="status">
              Présentation enregistrée.
            </p>
          )}
          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              Enregistrer
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default MomentsPresentationPage
