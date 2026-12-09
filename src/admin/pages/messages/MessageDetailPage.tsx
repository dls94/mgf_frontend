import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { messagesApi } from '../../../services/api/admin'
import type { ContactMessage } from '../../../types/contact'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { formatDateTime } from '../../format'

function MessageDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [message, setMessage] = useState<ContactMessage | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    messagesApi
      .get(id)
      .then(async (loaded) => {
        setMessage(loaded)
        // Ouvrir un message le marque comme lu.
        if (!loaded.is_read) {
          setMessage(await messagesApi.markAsRead(id))
        }
      })
      .catch((err: unknown) => setError(errorMessage(err)))
  }, [id])

  const subject = message?.subject ? `Re: ${message.subject}` : 'Re: votre message à Magnify Music'

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Message</h1>
        <Link to="/admin/messages">Retour aux messages</Link>
      </header>

      <ErrorBanner message={error} />
      {!message && !error && <Loading />}

      {message && (
        <article className="admin-panel admin-message">
          <h2>{message.subject ?? 'Sans objet'}</h2>
          <p className="admin-muted">
            De <strong>{message.name}</strong> ({message.email}), le {formatDateTime(message.created_at)}
          </p>
          <p className="admin-message__body">{message.message}</p>
          <div className="admin-form__actions">
            <a
              className="admin-button admin-button--primary"
              href={`mailto:${message.email}?subject=${encodeURIComponent(subject)}`}
            >
              Répondre par email
            </a>
            <ConfirmButton
              label="Supprimer"
              question="Supprimer ce message ?"
              onConfirm={async () => {
                try {
                  await messagesApi.remove(message.id)
                  navigate('/admin/messages')
                } catch (err) {
                  setError(errorMessage(err))
                }
              }}
            />
          </div>
        </article>
      )}
    </section>
  )
}

export default MessageDetailPage
