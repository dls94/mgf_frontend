import { useState, type FormEvent } from 'react'

import PageHeader from '../../components/layout/PageHeader/PageHeader'
import { sendContactMessage } from '../../services/api/contact'
import './Contact.css'

interface FormValues {
  name: string
  email: string
  subject: string
  message: string
  website: string
}

type FieldErrors = Partial<Record<keyof FormValues, string>>

const EMPTY: FormValues = { name: '', email: '', subject: '', message: '', website: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {}

  if (!values.name.trim()) errors.name = 'Indiquez votre nom.'
  if (!values.email.trim()) errors.email = 'Indiquez votre e-mail.'
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Saisissez une adresse e-mail valide.'
  if (!values.message.trim()) errors.message = 'Écrivez votre message.'

  return errors
}

function Contact() {
  const [values, setValues] = useState<FormValues>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  const update = (field: keyof FormValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFailure(null)

    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSending(true)
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim() || null,
        message: values.message.trim(),
        website: values.website,
      })
      setSent(true)
      setValues(EMPTY)
    } catch (error) {
      const detail = error instanceof Error ? ` (${error.message})` : ''
      setFailure(`Votre message n’a pas pu être envoyé${detail}. Réessayez dans un instant.`)
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHeader title="Contact">
        Booking, presse, démo ou simple question : écrivez-nous, nous répondons au plus vite.
      </PageHeader>

      <div className="page-content page-content--narrow">
        {sent ? (
          <div className="contact-success" role="status">
            <p>Merci, votre message a bien été envoyé. Nous revenons vers vous rapidement.</p>
            <button type="button" className="button-gold" onClick={() => setSent(false)}>
              Écrire un autre message
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <ContactField
              id="contact-name"
              label="Nom"
              value={values.name}
              error={errors.name}
              onChange={update('name')}
              autoComplete="name"
              maxLength={100}
              required
            />
            <ContactField
              id="contact-email"
              label="E-mail"
              type="email"
              value={values.email}
              error={errors.email}
              onChange={update('email')}
              autoComplete="email"
              required
            />
            <ContactField
              id="contact-subject"
              label="Objet (facultatif)"
              value={values.subject}
              error={errors.subject}
              onChange={update('subject')}
              maxLength={200}
            />
            <ContactField
              id="contact-message"
              label="Message"
              multiline
              value={values.message}
              error={errors.message}
              onChange={update('message')}
              maxLength={5000}
              required
            />

            {/* Pot de miel : invisible pour les humains, rempli par les robots. */}
            <div className="contact-form__trap" aria-hidden="true">
              <label htmlFor="contact-website">Site web</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(event) => update('website')(event.target.value)}
              />
            </div>

            {failure && (
              <p className="contact-form__failure" role="alert">
                {failure}
              </p>
            )}

            <button type="submit" className="button-gold contact-form__submit" disabled={sending}>
              {sending ? 'Envoi…' : 'Envoyer'}
            </button>
          </form>
        )}
      </div>
    </>
  )
}

interface ContactFieldProps {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  type?: string
  multiline?: boolean
  required?: boolean
  maxLength?: number
  autoComplete?: string
}

function ContactField({
  id,
  label,
  value,
  error,
  onChange,
  type = 'text',
  multiline = false,
  required = false,
  maxLength,
  autoComplete,
}: ContactFieldProps) {
  const errorId = `${id}-error`
  const shared = {
    id,
    name: id.replace('contact-', ''),
    value,
    required,
    maxLength,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className="contact-form__field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={7} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error && (
        <p id={errorId} className="contact-form__error">
          {error}
        </p>
      )}
    </div>
  )
}

export default Contact
