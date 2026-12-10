import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../../auth/AuthContext'
import { usersApi } from '../../../services/api/admin'
import ConfirmButton from '../../components/ConfirmButton'
import { ErrorBanner, Loading } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { ROLE_LABELS } from '../../format'
import { useAsync } from '../../../hooks/useAsync'
import { useArtists } from '../../useArtistNames'
import { deleteLockReason } from '../../userRights'

function UserListPage() {
  const { user: currentUser } = useAuth()
  const { data: users, error, loading, setData } = useAsync(usersApi.list)
  const { nameOf } = useArtists()
  const [actionError, setActionError] = useState<string | null>(null)
  // La liste fait foi : la session peut dater d'avant le compte propriétaire.
  const isOwner =
    users?.find((user) => user.id === currentUser?.id)?.is_owner ?? currentUser?.is_owner ?? false

  async function remove(id: string) {
    setActionError(null)
    try {
      await usersApi.remove(id)
      setData((users ?? []).filter((user) => user.id !== id))
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__header">
        <h1>Utilisateurs</h1>
        <Link to="/admin/users/new" className="admin-button admin-button--primary">
          Nouvel utilisateur
        </Link>
      </header>

      <ErrorBanner message={error ?? actionError} />
      {loading && <Loading />}

      {users && users.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Rôle</th>
              <th scope="col">Artiste lié</th>
              <th scope="col">État</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link to={`/admin/users/${user.id}`}>{user.email}</Link>
                  {user.id === currentUser?.id && <span className="admin-muted"> (vous)</span>}
                </td>
                <td>
                  {ROLE_LABELS[user.role]}
                  {user.is_owner && <> <span className="admin-badge admin-badge--published">Propriétaire</span></>}
                </td>
                <td>{nameOf(user.artist_id)}</td>
                <td>
                  <span className={`admin-badge ${user.is_active ? 'admin-badge--published' : 'admin-badge--draft'}`}>
                    {user.is_active ? 'Actif' : 'Désactivé'}
                  </span>
                </td>
                <td className="admin-table__actions">
                  <ConfirmButton
                    label="Supprimer"
                    question={`Supprimer ${user.email} ?`}
                    disabled={deleteLockReason(user, currentUser?.id, isOwner) !== null}
                    title={deleteLockReason(user, currentUser?.id, isOwner) ?? undefined}
                    onConfirm={() => remove(user.id)}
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

export default UserListPage
