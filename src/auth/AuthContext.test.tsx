import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { jsonResponse, mockFetch } from '../test/fetch'
import { AuthProvider, useAuth } from './AuthContext'
import { loadSession, saveSession } from './session'
import { setAuthToken, apiRequest } from '../services/api/client'

const user = { id: 'u1', email: 'admin@magnify.music', role: 'ADMIN' as const }

function validToken(): string {
  return `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.s`
}

function Probe() {
  const { user, login, logout, sessionExpired } = useAuth()
  return (
    <div>
      <p>{user ? `connecté : ${user.email}` : 'déconnecté'}</p>
      {sessionExpired && <p>session expirée</p>}
      <button onClick={() => void login('admin@magnify.music', 'secret')}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  )
}

afterEach(() => {
  localStorage.clear()
  setAuthToken(null)
  vi.unstubAllGlobals()
})

describe('AuthProvider', () => {
  it('connecte l’utilisateur et mémorise la session', async () => {
    const token = validToken()
    const fetchMock = mockFetch(jsonResponse({ access_token: token, token_type: 'bearer', user }))
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    await userEvent.click(screen.getByText('login'))

    expect(await screen.findByText('connecté : admin@magnify.music')).toBeInTheDocument()
    expect(loadSession()).toEqual({ token, user })
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/login')
  })

  it('restaure la session enregistrée', () => {
    saveSession({ token: validToken(), user })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(screen.getByText('connecté : admin@magnify.music')).toBeInTheDocument()
  })

  it('déconnecte et oublie la session', async () => {
    saveSession({ token: validToken(), user })
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    await userEvent.click(screen.getByText('logout'))

    expect(screen.getByText('déconnecté')).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })

  it('déconnecte quand l’API refuse le jeton', async () => {
    saveSession({ token: validToken(), user })
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    mockFetch(jsonResponse({ detail: 'Token expiré' }, 401))

    await act(async () => {
      await apiRequest('/admin/news').catch(() => undefined)
    })

    await waitFor(() => expect(screen.getByText('déconnecté')).toBeInTheDocument())
    expect(screen.getByText('session expirée')).toBeInTheDocument()
  })
})
