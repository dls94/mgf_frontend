import { Link } from 'react-router-dom'

import { messagesApi } from '../../../services/api/admin'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { formatDateTime } from '../../format'
import { useAsync } from '../../../hooks/useAsync'

function MessageListPage() {
  const { data, error, loading } = useAsync(messagesApi.list)
  const messages = data ? [...data].sort((a, b) => b.created_at.localeCompare(a.created_at)) : null
  const unread = messages?.filter((message) => !message.is_read).length ?? 0

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>
          Messages {messages && <span className="admin-muted">({unread} non lu{unread > 1 ? 's' : ''})</span>}
        </h1>
      </header>

      <ErrorBanner message={error} />
      {loading && <Loading />}
      {messages && messages.length === 0 && (
        <p className="admin-muted">Aucun message reçu par le formulaire de contact.</p>
      )}

      {messages && messages.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">De</th>
              <th scope="col">Objet</th>
              <th scope="col">Reçu le</th>
              <th scope="col">État</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id} className={message.is_read ? '' : 'admin-table__unread'}>
                <td>
                  <Link to={`/admin/messages/${message.id}`}>{message.name}</Link>
                  <div className="admin-muted">{message.email}</div>
                </td>
                <td>{message.subject ?? 'Sans objet'}</td>
                <td>{formatDateTime(message.created_at)}</td>
                <td>
                  {message.is_read ? (
                    <span className="admin-muted">Lu</span>
                  ) : (
                    <span className="admin-badge admin-badge--featured">Non lu</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default MessageListPage
