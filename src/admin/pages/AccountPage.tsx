import { useState } from 'react'
import type { FormEvent } from 'react'

import { useAuth } from '../../auth/AuthContext'
import { changePassword } from '../../services/api/auth'
import { errorMessage } from '../../utils/errors'
import Field from '../components/Field'
import { ErrorBanner, SuccessBanner } from '../components/Feedback'
import { hasErrors } from '../validation'
import type { FormErrors } from '../validation'

interface PasswordForm {
  current: string
  next: string
  confirm: string
}

const EMPTY: PasswordForm = { current: '', next: '', confirm: '' }
const MIN_PASSWORD_LENGTH = 8

function validate(form: PasswordForm): FormErrors<PasswordForm> {
  const errors: FormErrors<PasswordForm> = {}
  if (!form.current) errors.current = 'Saisissez votre mot de passe actuel.'
  if (form.next.length < MIN_PASSWORD_LENGTH) errors.next = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`
  else if (form.next === form.current) errors.next = 'Choisissez un mot de passe différent de l’actuel.'
  if (form.confirm !== form.next) errors.confirm = 'Les deux mots de passe ne correspondent pas.'
  return errors
}

/** « Mon compte » : l'utilisateur connecté change son mot de passe. */
function AccountPage() {
  const { user } = useAuth()
  const [form, setForm] = useState<PasswordForm>(EMPTY)
  const [errors, setErrors] = useState<FormErrors<PasswordForm>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    setApiError(null)
    setSuccess(null)
    if (hasErrors(nextErrors)) return

    setSaving(true)
    try {
      await changePassword(form.current, form.next)
      setForm(EMPTY)
      setSuccess('Votre mot de passe a été modifié.')
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Mon compte</h1>
      </header>
      <p className="admin-muted">Connecté en tant que {user?.email}</p>

      <ErrorBanner message={apiError} />
      <SuccessBanner message={success} />

      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <h2>Changer mon mot de passe</h2>
        <Field label="Mot de passe actuel" error={errors.current}>
          <input
            type="password"
            autoComplete="current-password"
            value={form.current}
            onChange={(e) => setForm({ ...form, current: e.target.value })}
          />
        </Field>
        <Field label="Nouveau mot de passe" error={errors.next} hint={`Au moins ${MIN_PASSWORD_LENGTH} caractères.`}>
          <input
            type="password"
            autoComplete="new-password"
            value={form.next}
            onChange={(e) => setForm({ ...form, next: e.target.value })}
          />
        </Field>
        <Field label="Confirmer le nouveau mot de passe" error={errors.confirm}>
          <input
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          />
        </Field>
        <div className="admin-form__actions">
          <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
            Changer le mot de passe
          </button>
        </div>
      </form>
    </section>
  )
}

export default AccountPage
