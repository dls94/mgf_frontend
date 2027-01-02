import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import logo from '../../assets/logo.png'
import { useAuth } from '../../auth/AuthContext'

const LINKS = [
  { to: '/admin', label: 'Tableau de bord', end: true },
  { to: '/admin/artists', label: 'Artistes' },
  { to: '/admin/releases', label: 'Sorties' },
  { to: '/admin/events', label: 'Événements' },
  { to: '/admin/news', label: 'Actualités' },
  { to: '/admin/moments', label: 'Magnify Moment' },
  { to: '/admin/messages', label: 'Messages', adminOnly: true },
  { to: '/admin/royalties', label: 'Revenus', adminOnly: true },
  { to: '/admin/users', label: 'Utilisateurs', adminOnly: true },
]

function AdminLayout() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()
  const links = LINKS.filter((link) => !link.adminOnly || user?.role === 'ADMIN')

  // Le rôle a pu changer depuis la connexion.
  useEffect(() => {
    void refreshUser()
  }, [refreshUser])

  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <NavLink to="/admin" className="admin__logo">
          <img src={logo} alt="Magnify Music" />
        </NavLink>
        <nav aria-label="Navigation du back-office">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin__account">
          <span>{user?.email}</span>
          <NavLink to="/admin/account">Mon compte</NavLink>
          <NavLink to="/">Voir le site</NavLink>
          <button
            type="button"
            className="admin-button admin-button--ghost"
            onClick={() => {
              logout()
              navigate('/admin/login')
            }}
          >
            Se déconnecter
          </button>
        </div>
      </aside>
      {/* key : les pages se rechargent si le rôle change. */}
      <div className="admin__content" key={user?.role}>
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
