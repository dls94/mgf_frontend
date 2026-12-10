import { useState } from 'react'
import { NavLink } from 'react-router-dom'

import logo from '../../../assets/logo.png'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/artists', label: 'Artistes' },
  { to: '/releases', label: 'Sorties' },
  { to: '/events', label: 'Concerts' },
  { to: '/magnify-moment', label: 'Magnify Moment' },
]

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const links = (
    <>
      {LINKS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} onClick={closeMenu}>
          {label}
        </NavLink>
      ))}
      <NavLink className="site-header__contact" to="/contact" onClick={closeMenu}>
        Contact
      </NavLink>
    </>
  )

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <NavLink className="site-header__logo" to="/" onClick={closeMenu}>
          <img src={logo} alt="Magnify Music" />
        </NavLink>

        <button
          className="site-header__menu-button"
          type="button"
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>

        <nav className="site-header__nav" aria-label="Navigation principale">
          {links}
        </nav>

        {isMenuOpen && (
          <nav className="site-header__mobile-nav" aria-label="Navigation mobile">
            {links}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
