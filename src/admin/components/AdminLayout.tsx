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
  { to: '/admin/messages', label: 'Messages' },
  { to: '/admin/royalties', label: 'Revenus' },
  { to: '/admin/users', label: 'Utilisateurs' },
]

function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <NavLink to="/admin" className="admin__logo">
          <img src={logo} alt="Magnify Music" />
        </NavLink>
        <nav aria-label="Navigation du back-office">
          {LINKS.map((link) => (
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
      <div className="admin__content">
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
