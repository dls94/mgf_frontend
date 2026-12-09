import { useState } from 'react'
import { Link } from 'react-router-dom'

import { artistsApi } from '../../../services/api/admin'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { useAsync } from '../../../hooks/useAsync'

function ArtistListPage() {
  const { data: artists, error, loading, setData } = useAsync(artistsApi.list)
  const [actionError, setActionError] = useState<string | null>(null)

  async function remove(id: string) {
    setActionError(null)
    try {
      await artistsApi.remove(id)
      setData((artists ?? []).filter((artist) => artist.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Artistes</h1>
        <Link to="/admin/artists/new" className="admin-button admin-button--primary">
          Nouvel artiste
        </Link>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}

      {artists && artists.length === 0 && <p className="admin-muted">Aucun artiste pour l’instant.</p>}

      {artists && artists.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">Liens</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {artists.map((artist) => (
              <tr key={artist.id}>
                <td>
                  <Link to={`/admin/artists/${artist.id}`}>{artist.name}</Link>
                  {artist.is_former && <span className="admin-badge admin-badge--former">Ancien artiste</span>}
                </td>
                <td className="admin-muted">
                  {[artist.spotify_url && 'Spotify', artist.instagram_url && 'Instagram']
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </td>
                <td className="admin-table__actions">
                  <ConfirmButton
                    label="Supprimer"
                    question={`Supprimer ${artist.name} ?`}
                    onConfirm={() => remove(artist.id)}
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

export default ArtistListPage
