import { useState } from 'react'
import { Link } from 'react-router-dom'

import { releasesApi } from '../../../services/api/admin'
import type { Release } from '../../../types/release'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import StatusBadge from '../../components/StatusBadge'
import { errorMessage } from '../../../utils/errors'
import { RELEASE_TYPE_LABELS, formatDate } from '../../format'
import { useAsync } from '../../../hooks/useAsync'
import { useArtists } from '../../useArtistNames'

function ReleaseListPage() {
  const { data, error, loading, setData } = useAsync(releasesApi.list)
  const { nameOf } = useArtists()
  const [actionError, setActionError] = useState<string | null>(null)
  const releases = data ? [...data].sort((a, b) => b.release_date.localeCompare(a.release_date)) : null

  async function run(action: () => Promise<Release>) {
    setActionError(null)
    try {
      const updated = await action()
      setData(
        (data ?? []).map((release) => {
          if (release.id === updated.id) return updated
          // Une seule sortie peut être à la une.
          return updated.is_featured ? { ...release, is_featured: false } : release
        }),
      )
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  async function remove(id: string) {
    setActionError(null)
    try {
      await releasesApi.remove(id)
      setData((data ?? []).filter((release) => release.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Sorties</h1>
        <Link to="/admin/releases/new" className="admin-button admin-button--primary">
          Nouvelle sortie
        </Link>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}
      {releases && releases.length === 0 && <p className="admin-muted">Aucune sortie pour l’instant.</p>}

      {releases && releases.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Titre</th>
              <th scope="col">Artiste</th>
              <th scope="col">Type</th>
              <th scope="col">Date</th>
              <th scope="col">Statut</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {releases.map((release) => (
              <tr key={release.id}>
                <td>
                  <Link to={`/admin/releases/${release.id}`}>{release.title}</Link>
                </td>
                <td>{nameOf(release.artist_id)}</td>
                <td>{RELEASE_TYPE_LABELS[release.release_type]}</td>
                <td>{formatDate(release.release_date)}</td>
                <td>
                  <StatusBadge published={Boolean(release.is_published)} />
                  {release.is_featured && <span className="admin-badge admin-badge--featured">À la une</span>}
                </td>
                <td className="admin-table__actions">
                  {release.is_published ? (
                    <button type="button" className="admin-button" onClick={() => run(() => releasesApi.unpublish(release.id))}>
                      Dépublier
                    </button>
                  ) : (
                    <button type="button" className="admin-button" onClick={() => run(() => releasesApi.publish(release.id))}>
                      Publier
                    </button>
                  )}
                  {release.is_published &&
                    (release.is_featured ? (
                      <button type="button" className="admin-button" onClick={() => run(() => releasesApi.unfeature(release.id))}>
                        Retirer de la une
                      </button>
                    ) : (
                      <button type="button" className="admin-button" onClick={() => run(() => releasesApi.feature(release.id))}>
                        Mettre à la une
                      </button>
                    ))}
                  <ConfirmButton
                    label="Supprimer"
                    question={`Supprimer ${release.title} ?`}
                    onConfirm={() => remove(release.id)}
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

export default ReleaseListPage
