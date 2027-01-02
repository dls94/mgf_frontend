import { Link, Outlet } from 'react-router-dom'

import { useAuth } from '../../auth/AuthContext'

/** Rubriques réservées aux administrateurs (un éditeur ne gère que le contenu). */
function AdminOnly() {
  const { user } = useAuth()

  if (user?.role !== 'ADMIN') {
    return (
      <section className="admin-page">
        <header className="admin-page__header">
          <h1>Accès réservé</h1>
        </header>
        <p>Cette rubrique est réservée aux administrateurs.</p>
        <Link to="/admin">Retour au tableau de bord</Link>
      </section>
    )
  }

  return <Outlet />
}

export default AdminOnly
