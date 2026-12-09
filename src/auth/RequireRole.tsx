import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import type { UserRole } from '../types/auth'
import { useAuth } from './AuthContext'

interface RequireRoleProps {
  role: UserRole
  children: ReactNode
}

/** Protège une route : connexion obligatoire et rôle attendu. */
function RequireRole({ role, children }: RequireRoleProps) {
  const { user, logout } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  if (user.role !== role) {
    return (
      <main className="admin-denied">
        <h1>Accès réservé</h1>
        <p>
          Votre compte ({user.email}) n’a pas accès au back-office. L’espace artiste
          arrive bientôt.
        </p>
        <button type="button" className="admin-button" onClick={logout}>
          Se déconnecter
        </button>
      </main>
    )
  }

  return children
}

export default RequireRole
