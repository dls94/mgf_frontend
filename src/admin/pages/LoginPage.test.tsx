import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderAt, signIn, validToken } from '../../test/auth'
import { jsonResponse, mockFetch } from '../../test/fetch'
import LoginPage from './LoginPage'

const routes = { path: '/admin/login', extraRoutes: [{ path: '/admin', text: 'tableau de bord' }] }

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('LoginPage', () => {
  it('demande l’email et le mot de passe', async () => {
    const fetchMock = mockFetch()
    renderAt(<LoginPage />, routes)

    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    expect(screen.getByText('L’email est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('Le mot de passe est obligatoire.')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('affiche l’erreur de l’API quand les identifiants sont faux', async () => {
    mockFetch(jsonResponse({ detail: 'Email ou mot de passe incorrect.' }, 401))
    renderAt(<LoginPage />, routes)

    await userEvent.type(screen.getByLabelText('Email'), 'admin@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'mauvais')
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect.')
  })

  it('redirige vers le tableau de bord après connexion', async () => {
    mockFetch(
      jsonResponse({
        access_token: validToken(),
        token_type: 'bearer',
        user: { id: 'u1', email: 'admin@magnify.music', role: 'ADMIN' },
      }),
    )
    renderAt(<LoginPage />, routes)

    await userEvent.type(screen.getByLabelText('Email'), 'admin@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret')
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    expect(await screen.findByText('tableau de bord')).toBeInTheDocument()
  })

  it('redirige directement un administrateur déjà connecté', () => {
    signIn('ADMIN')

    renderAt(<LoginPage />, routes)

    expect(screen.getByText('tableau de bord')).toBeInTheDocument()
  })
})
