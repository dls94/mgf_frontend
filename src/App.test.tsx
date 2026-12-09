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

vi.mock('./pages/Events/Events', () => ({
  default: () => <h1>Événements</h1>,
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
})
