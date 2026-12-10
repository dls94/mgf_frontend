import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { releasesApi } from '../../../services/api/admin'
import type { Release, ReleaseType } from '../../../types/release'
import ArtistSelect from '../../components/ArtistSelect'
import ConfirmButton from '../../components/ConfirmButton'
import Field from '../../components/Field'
import { ErrorBanner, Loading, SuccessBanner } from '../../components/Feedback'
import StatusBadge from '../../components/StatusBadge'
import { errorMessage } from '../../../utils/errors'
import { RELEASE_TYPE_LABELS } from '../../format'
import { useArtists } from '../../useArtistNames'
import { emptyToNull, hasErrors, isUrl } from '../../validation'
import type { FormErrors } from '../../validation'
import TracksEditor from './TracksEditor'

interface ReleaseForm {
  title: string
  artist_id: string
  release_type: ReleaseType
  release_date: string
  cover_url: string
  spotify_url: string
  smart_link_url: string
  upc: string
}

const EMPTY: ReleaseForm = {
  title: '',
  artist_id: '',
  release_type: 'SINGLE',
  release_date: '',
  cover_url: '',
  spotify_url: '',
  smart_link_url: '',
  upc: '',
}

function validate(form: ReleaseForm): FormErrors<ReleaseForm> {
  const errors: FormErrors<ReleaseForm> = {}
  if (!form.title.trim()) errors.title = 'Le titre est obligatoire.'
  if (!form.release_date) errors.release_date = 'La date de sortie est obligatoire.'
  if (form.cover_url.trim() && !isUrl(form.cover_url)) errors.cover_url = 'Lien invalide (https://…).'
  if (form.spotify_url.trim() && !isUrl(form.spotify_url))
    errors.spotify_url = 'Lien invalide (https://…).'
  if (form.smart_link_url.trim() && !isUrl(form.smart_link_url))
    errors.smart_link_url = 'Lien invalide (https://…).'
  return errors
}

function toForm(release: Release): ReleaseForm {
  return {
    title: release.title,
    artist_id: release.artist_id ?? '',
    release_type: release.release_type,
    release_date: release.release_date,
    cover_url: release.cover_url ?? '',
    spotify_url: release.spotify_url ?? '',
    smart_link_url: release.smart_link_url ?? '',
    upc: release.upc ?? '',
  }
}

function ReleaseFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { artists } = useArtists()
  const [release, setRelease] = useState<Release | null>(null)
  const [form, setForm] = useState<ReleaseForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<ReleaseForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    releasesApi
      .get(id)
      .then((loaded) => {
        setRelease(loaded)
        setForm(toForm(loaded))
      })
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const bind = (field: keyof ReleaseForm) => ({
    value: form[field],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }),
  })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    setApiError(null)
    setSuccess(null)
    if (hasErrors(nextErrors)) return

    const base = {
      title: form.title.trim(),
      artist_id: form.artist_id || null,
      release_type: form.release_type,
      release_date: form.release_date,
      cover_url: emptyToNull(form.cover_url),
    }

    setSaving(true)
    try {
      if (id) {
        const saved = await releasesApi.update(id, {
          ...base,
          spotify_url: emptyToNull(form.spotify_url),
          smart_link_url: emptyToNull(form.smart_link_url),
          upc: emptyToNull(form.upc),
        })
        setRelease(saved)
        setSuccess('Sortie enregistrée.')
      } else {
        const created = await releasesApi.create(base)
        navigate(`/admin/releases/${created.id}`)
      }
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function runAction(action: () => Promise<Release>) {
    setApiError(null)
    setSuccess(null)
    try {
      setRelease(await action())
    } catch (err) {
      setApiError(errorMessage(err))
    }
  }

  const canPublish = Boolean(release?.cover_url && release.tracks && release.tracks.length > 0)

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? release?.title ?? 'Sortie' : 'Nouvelle sortie'}</h1>
        <Link to="/admin/releases">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      <SuccessBanner message={success} />

      {loading ? (
        <Loading />
      ) : (
        <div className="admin-columns">
          <form className="admin-form admin-panel" onSubmit={handleSubmit} noValidate>
            <h2>Informations</h2>
            <Field label="Titre" error={errors.title}>
              <input type="text" {...bind('title')} />
            </Field>
            <Field label="Artiste">
              <ArtistSelect
                artists={artists}
                value={form.artist_id}
                onChange={(value) => setForm({ ...form, artist_id: value })}
              />
            </Field>
            <Field label="Type">
              <select {...bind('release_type')}>
                {Object.entries(RELEASE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date de sortie" error={errors.release_date}>
              <input type="date" {...bind('release_date')} />
            </Field>
            <Field label="Pochette (URL)" error={errors.cover_url}>
              <input type="url" {...bind('cover_url')} />
            </Field>
            {id && (
              <>
                <Field label="Lien Spotify" error={errors.spotify_url}>
                  <input type="url" {...bind('spotify_url')} />
                </Field>
                <Field label="Smart link (ampl.ink, Linktree…)" error={errors.smart_link_url}>
                  <input type="url" {...bind('smart_link_url')} />
                </Field>
                <Field label="UPC (code-barres)">
                  <input type="text" {...bind('upc')} />
                </Field>
              </>
            )}
            <div className="admin-form__actions">
              <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
                {id ? 'Enregistrer' : 'Créer la sortie'}
              </button>
            </div>
          </form>

          {release && (
            <div className="admin-stack">
              <section className="admin-panel">
                <h2>Publication</h2>
                <p>
                  <StatusBadge published={Boolean(release.is_published)} />
                  {release.is_featured && (
                    <span className="admin-badge admin-badge--featured">À la une</span>
                  )}
                </p>
                <div className="admin-form__actions">
                  {release.is_published ? (
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => runAction(() => releasesApi.unpublish(release.id))}
                    >
                      Dépublier
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="admin-button admin-button--primary"
                      disabled={!canPublish}
                      onClick={() => runAction(() => releasesApi.publish(release.id))}
                    >
                      Publier
                    </button>
                  )}
                  {release.is_published &&
                    (release.is_featured ? (
                      <button
                        type="button"
                        className="admin-button"
                        onClick={() => runAction(() => releasesApi.unfeature(release.id))}
                      >
                        Retirer de la une
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="admin-button"
                        onClick={() => runAction(() => releasesApi.feature(release.id))}
                      >
                        Mettre à la une
                      </button>
                    ))}
                </div>
                {!release.is_published && !canPublish && (
                  <p className="admin-muted">
                    Ajoutez une pochette et au moins un morceau pour pouvoir publier.
                  </p>
                )}
              </section>

              <TracksEditor release={release} onSaved={setRelease} />

              <section className="admin-panel">
                <h2>Supprimer</h2>
                <ConfirmButton
                  label="Supprimer la sortie"
                  question="Supprimer définitivement cette sortie ?"
                  onConfirm={async () => {
                    try {
                      await releasesApi.remove(release.id)
                      navigate('/admin/releases')
                    } catch (err) {
                      setApiError(errorMessage(err))
                    }
                  }}
                />
              </section>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default ReleaseFormPage
