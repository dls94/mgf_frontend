import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useAuth } from '../../../auth/AuthContext'
import { usersApi } from '../../../services/api/admin'
import type { UserRole } from '../../../types/auth'
import ArtistSelect from '../../components/ArtistSelect'
import Field from '../../components/Field'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { ROLE_HINTS, ROLE_LABELS } from '../../format'
import { useArtists } from '../../useArtistNames'
import { rightsLockReason, OWNER_PRIVATE_HINT } from '../../userRights'
import { hasErrors, isEmail } from '../../validation'
import type { User } from '../../../types/user'
import type { FormErrors } from '../../validation'

interface UserForm {
  email: string
  password: string
  role: UserRole
  artist_id: string
  is_active: boolean
}

const EMPTY: UserForm = { email: '', password: '', role: 'ADMIN', artist_id: '', is_active: true }

const MIN_PASSWORD_LENGTH = 8

function validate(form: UserForm, isNew: boolean): FormErrors<UserForm> {
  const errors: FormErrors<UserForm> = {}
  if (!form.email.trim()) errors.email = 'L’email est obligatoire.'
  else if (!isEmail(form.email)) errors.email = 'L’email est invalide.'
  if (isNew && form.password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`
  if (form.role === 'ARTIST' && !form.artist_id)
    errors.artist_id = 'Choisissez l’artiste lié à ce compte.'
  return errors
}

function UserFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const { artists } = useArtists()
  const [form, setForm] = useState<UserForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<UserForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [target, setTarget] = useState<User | null>(null)
  const [actorIsOwner, setActorIsOwner] = useState(currentUser?.is_owner ?? false)
  const lockReason = target ? rightsLockReason(target, currentUser?.id, actorIsOwner) : null
  // Le compte propriétaire n'est modifiable que par lui-même.
  const readOnly = Boolean(target?.is_owner && target.id !== currentUser?.id)

  useEffect(() => {
    if (!id) return
    usersApi
      .get(id)
      .then((user) => {
        setTarget(user)
        if (user.id === currentUser?.id) setActorIsOwner(user.is_owner)
        setForm({
          email: user.email,
          password: '',
          role: user.role,
          artist_id: user.artist_id ?? '',
          is_active: user.is_active,
        })
      })
      .catch((err: unknown) => setApiError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, currentUser?.id])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form, !id)
    setErrors(nextErrors)
    setApiError(null)
    if (hasErrors(nextErrors)) return

    const artistId = form.role === 'ARTIST' ? form.artist_id : null

    setSaving(true)
    try {
      if (id) {
        await usersApi.update(id, {
          email: form.email.trim(),
          role: form.role,
          artist_id: artistId,
          is_active: form.is_active,
        })
      } else {
        await usersApi.create({
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          artist_id: artistId,
        })
      }
      navigate('/admin/users')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>{id ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'}</h1>
        <Link to="/admin/users">Retour à la liste</Link>
      </header>

      <ErrorBanner message={apiError} />
      {readOnly && <p className="admin-muted">{OWNER_PRIVATE_HINT}</p>}
      {loading ? (
        <Loading />
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              autoComplete="off"
              value={form.email}
              disabled={readOnly}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          {!id && (
            <Field label="Mot de passe" error={errors.password} hint="Au moins 8 caractères. Transmettez-le à la personne de façon sûre.">
              <input
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
          )}
          <Field label="Rôle" hint={lockReason ?? ROLE_HINTS[form.role]}>
            <select
              value={form.role}
              disabled={lockReason !== null}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {form.role === 'ARTIST' && (
            <Field label="Artiste lié" error={errors.artist_id}>
              <ArtistSelect
                artists={artists}
                value={form.artist_id}
                emptyLabel="— Choisir —"
                onChange={(value) => setForm({ ...form, artist_id: value })}
              />
            </Field>
          )}
          {id && (
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.is_active}
                disabled={lockReason !== null}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Compte actif
            </label>
          )}

          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving || readOnly}>
              {id ? 'Enregistrer' : 'Créer l’utilisateur'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default UserFormPage
