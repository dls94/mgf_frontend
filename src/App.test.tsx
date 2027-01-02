import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { signIn } from './test/auth'

vi.mock('./pages/Home/Home', () => ({
  default: () => <h1>Magnify Music</h1>,
}))

vi.mock('./pages/Artists/Artists', () => ({
  default: () => <h1>Artistes</h1>,
}))

vi.mock('./pages/Releases/Releases', () => ({
  default: () => <h1>Releases</h1>,
}))

vi.mock('./pages/ReleaseDetail/ReleaseDetail', () => ({
  default: () => <h1>Détail de sortie</h1>,
}))

vi.mock('./pages/ArtistDetail/ArtistDetail', () => ({
  default: () => <h1>Détail d’artiste</h1>,
}))

vi.mock('./pages/Events/Events', () => ({
  default: () => <h1>Événements</h1>,
}))

vi.mock('./pages/Contact/Contact', () => ({
  default: () => <h1>Contact</h1>,
}))

vi.mock('./admin/pages/DashboardPage', () => ({
  default: () => <h1>Tableau de bord</h1>,
}))

import App from './App'

afterEach(() => localStorage.clear())

describe('App', () => {
  it('affiche la page d’accueil', () => {
    window.history.pushState({}, '', '/')

    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: /magnify music/i,
      }),
    ).toBeInTheDocument()
  })

  it('affiche la page artistes', () => {
    window.history.pushState({}, '', '/artists')

    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: /artistes/i,
      }),
    ).toBeInTheDocument()
  })

  it('affiche la page d’une sortie', () => {
    window.history.pushState({}, '', '/releases/r1')

    render(<App />)

    expect(screen.getByRole('heading', { name: 'Détail de sortie' })).toBeInTheDocument()
  })

  it('affiche la page d’un artiste', () => {
    window.history.pushState({}, '', '/artists/a1')

    render(<App />)

    expect(screen.getByRole('heading', { name: 'Détail d’artiste' })).toBeInTheDocument()
  })

  it('affiche le pied de page sur la vitrine', () => {
    window.history.pushState({}, '', '/')

    render(<App />)

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('affiche la page contact', () => {
    window.history.pushState({}, '', '/contact')

    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: /contact/i })).toBeInTheDocument()
  })

  it('affiche les mentions légales', () => {
    window.history.pushState({}, '', '/mentions-legales')

    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /mentions légales/i }),
    ).toBeInTheDocument()
  })

  it('n’affiche pas le pied de page de la vitrine dans le back-office', () => {
    window.history.pushState({}, '', '/admin')

    render(<App />)

    expect(screen.queryByText(/music label/i)).not.toBeInTheDocument()
  })

  it('affiche une page introuvable pour une adresse inconnue', () => {
    window.history.pushState({}, '', '/nimporte-quoi')

    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: /page introuvable/i })).toBeInTheDocument()
  })

  it('envoie un visiteur du back-office vers la page de connexion', () => {
    window.history.pushState({}, '', '/admin')

    render(<App />)

    expect(screen.getByRole('heading', { name: /back-office/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument()
  })

  it('ouvre le tableau de bord à un administrateur connecté', () => {
    signIn('ADMIN')
    window.history.pushState({}, '', '/admin')

    render(<App />)

    expect(screen.getByRole('heading', { name: /tableau de bord/i })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: /back-office/i })).toBeInTheDocument()
  })

  it.each(['/admin/royalties', '/admin/messages', '/admin/users'])(
    'refuse %s à un éditeur',
    (path) => {
      signIn('EDITOR')
      window.history.pushState({}, '', path)

      render(<App />)

      expect(screen.getByText(/réservée aux administrateurs/i)).toBeInTheDocument()
    },
  )
})
