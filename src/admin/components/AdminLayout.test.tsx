import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { AuthProvider } from '../../auth/AuthContext'
import { loadSession } from '../../auth/session'
import { getMe } from '../../services/api/auth'
import { signIn } from '../../test/auth'
import AdminLayout from './AdminLayout'

vi.mock('../../services/api/auth', () => ({ getMe: vi.fn(), login: vi.fn() }))

beforeEach(() => {
  vi.mocked(getMe).mockRejectedValue(new Error('hors ligne'))
})
afterEach(() => localStorage.clear())

function renderLayout() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<p>contenu</p>} />
          </Route>
          <Route path="/admin/login" element={<p>page de connexion</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('AdminLayout', () => {
  it('affiche la navigation du back-office et le compte connecté', () => {
    signIn('ADMIN')
    renderLayout()

    const nav = screen.getByRole('navigation', { name: /back-office/i })
    for (const label of ['Artistes', 'Sorties', 'Événements', 'Actualités', 'Messages', 'Revenus', 'Utilisateurs']) {
      expect(nav).toHaveTextContent(label)
    }
    expect(screen.getByText('admin@magnify.music')).toBeInTheDocument()
    expect(screen.getByText('contenu')).toBeInTheDocument()
  })

  it('ne montre à un éditeur que les rubriques de contenu', () => {
    signIn('EDITOR')
    renderLayout()

    const nav = screen.getByRole('navigation', { name: /back-office/i })
    for (const label of ['Artistes', 'Sorties', 'Événements', 'Actualités', 'Magnify Moment']) {
      expect(nav).toHaveTextContent(label)
    }
    for (const label of ['Messages', 'Revenus', 'Utilisateurs']) {
      expect(nav).not.toHaveTextContent(label)
    }
  })

  it('applique un rôle modifié depuis la connexion', async () => {
    const user = signIn('ADMIN')
    vi.mocked(getMe).mockResolvedValue({ ...user, role: 'EDITOR' })
    renderLayout()

    await waitFor(() => expect(screen.queryByText('Revenus')).not.toBeInTheDocument())
    expect(loadSession()?.user.role).toBe('EDITOR')
  })

  it('déconnecte et revient à la page de connexion', async () => {
    signIn('ADMIN')
    renderLayout()

    await userEvent.click(screen.getByRole('button', { name: /se déconnecter/i }))

    expect(screen.getByText('page de connexion')).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })
})
