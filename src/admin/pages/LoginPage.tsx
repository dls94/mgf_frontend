import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import logo from '../../assets/logo.png'
import { useAuth } from '../../auth/AuthContext'
import { canAccessBackOffice } from '../../auth/roles'
import Field from '../components/Field'
import { ErrorBanner } from '../components/Feedback'
import { errorMessage } from '../../utils/errors'
import { hasErrors, isEmail } from '../validation'
import type { FormErrors } from '../validation'

interface Credentials {
  email: string
  password: string
}

function validate({ email, password }: Credentials): FormErrors<Credentials> {
  return {
    email: !email.trim()
      ? 'L’email est obligatoire.'
      : !isEmail(email)
        ? 'L’email est invalide.'
        : undefined,
    password: password ? undefined : 'Le mot de passe est obligatoire.',
  }
}

function LoginPage() {
  const { user, login, sessionExpired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/admin'

  const [values, setValues] = useState<Credentials>({ email: '', password: '' })
  const [errors, setErrors] = useState<FormErrors<Credentials>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (canAccessBackOffice(user?.role)) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setApiError(null)

    if (hasErrors(nextErrors)) {
      return
    }

    setSubmitting(true)
    try {
      await login(values.email.trim(), values.password)
      navigate(from, { replace: true })
    } catch (error) {
      setApiError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit} noValidate>
        <img src={logo} alt="Magnify Music" className="admin-login__logo" />
        <h1>Back-office</h1>

        {sessionExpired && !apiError && (
          <p className="admin-banner admin-banner--info" role="status">
            Votre session a expiré. Reconnectez-vous.
          </p>
        )}
        <ErrorBanner message={apiError} />

        <Field label="Email" error={errors.email}>
          <input
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
        </Field>

        <Field label="Mot de passe" error={errors.password}>
          <input
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
          />
        </Field>

        <button type="submit" className="admin-button admin-button--primary" disabled={submitting}>
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </main>
  )
}

export default LoginPage
