import { useState } from 'react'
import { Link } from 'react-router-dom'

import { momentsApi } from '../../../services/api/admin'
import type { Moment } from '../../../types/moment'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import StatusBadge from '../../components/StatusBadge'
import { errorMessage } from '../../../utils/errors'
import { formatDate } from '../../format'
import { useAsync } from '../../../hooks/useAsync'

function MomentListPage() {
  const { data, error, loading, setData } = useAsync(momentsApi.list)
  const [actionError, setActionError] = useState<string | null>(null)

  async function run(action: () => Promise<Moment>) {
    setActionError(null)
    try {
      const updated = await action()
      setData((data ?? []).map((m) => (m.id === updated.id ? updated : m)))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  async function remove(id: string) {
    setActionError(null)
    try {
      await momentsApi.remove(id)
      setData((data ?? []).filter((m) => m.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Magnify Moment</h1>
        <div className="admin-table__actions">
          <Link to="/admin/moments/presentation" className="admin-button">
            Présentation du projet
          </Link>
          <Link to="/admin/moments/new" className="admin-button admin-button--primary">
            Nouveau passage
          </Link>
        </div>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}
      {data && data.length === 0 && <p className="admin-muted">Aucun passage pour l’instant.</p>}

      {data && data.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Artiste invité</th>
              <th scope="col">Titre</th>
              <th scope="col">Date</th>
              <th scope="col">Statut</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((moment) => (
              <tr key={moment.id}>
                <td>
                  <Link to={`/admin/moments/${moment.id}`}>{moment.guest_name}</Link>
                </td>
                <td>{moment.title ?? '—'}</td>
                <td>{moment.recorded_on ? formatDate(moment.recorded_on) : '—'}</td>
                <td>
                  <StatusBadge published={moment.is_published} />
                </td>
                <td className="admin-table__actions">
                  <a className="admin-button" href={moment.youtube_url} target="_blank" rel="noopener noreferrer">
                    Voir la vidéo
                  </a>
                  {moment.is_published ? (
                    <button type="button" className="admin-button" onClick={() => run(() => momentsApi.unpublish(moment.id))}>
                      Dépublier
                    </button>
                  ) : (
                    <button type="button" className="admin-button" onClick={() => run(() => momentsApi.publish(moment.id))}>
                      Publier
                    </button>
                  )}
                  <ConfirmButton
                    label="Supprimer"
                    question={`Supprimer le passage de « ${moment.guest_name} » ?`}
                    onConfirm={() => remove(moment.id)}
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

export default MomentListPage
