import { useState } from 'react'
import { Link } from 'react-router-dom'

import { newsApi } from '../../../services/api/admin'
import type { News } from '../../../types/news'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import StatusBadge from '../../components/StatusBadge'
import { errorMessage } from '../../../utils/errors'
import { formatDate } from '../../format'
import { useAsync } from '../../../hooks/useAsync'

function NewsListPage() {
  const { data, error, loading, setData } = useAsync(newsApi.list)
  const [actionError, setActionError] = useState<string | null>(null)
  const items = data ? [...data].sort((a, b) => b.created_at.localeCompare(a.created_at)) : null

  async function run(action: () => Promise<News>) {
    setActionError(null)
    try {
      const updated = await action()
      setData((data ?? []).map((news) => (news.id === updated.id ? updated : news)))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  async function remove(id: string) {
    setActionError(null)
    try {
      await newsApi.remove(id)
      setData((data ?? []).filter((news) => news.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Actualités</h1>
        <Link to="/admin/news/new" className="admin-button admin-button--primary">
          Nouvelle actualité
        </Link>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}
      {items && items.length === 0 && <p className="admin-muted">Aucune actualité pour l’instant.</p>}

      {items && items.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Titre</th>
              <th scope="col">Créée le</th>
              <th scope="col">Statut</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((news) => (
              <tr key={news.id}>
                <td>
                  <Link to={`/admin/news/${news.id}`}>{news.title}</Link>
                </td>
                <td>{formatDate(news.created_at)}</td>
                <td>
                  <StatusBadge published={news.is_published} />
                </td>
                <td className="admin-table__actions">
                  {news.is_published ? (
                    <button type="button" className="admin-button" onClick={() => run(() => newsApi.unpublish(news.id))}>
                      Dépublier
                    </button>
                  ) : (
                    <button type="button" className="admin-button" onClick={() => run(() => newsApi.publish(news.id))}>
                      Publier
                    </button>
                  )}
                  <ConfirmButton
                    label="Supprimer"
                    question={`Supprimer « ${news.title} » ?`}
                    onConfirm={() => remove(news.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default NewsListPage
