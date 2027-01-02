import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { renderAt, signIn } from '../test/auth'
import RequireRole from './RequireRole'

const protectedPage = (
  <RequireRole roles={['ADMIN', 'EDITOR']}>
    <p>contenu admin</p>
  </RequireRole>
)

afterEach(() => localStorage.clear())

describe('RequireRole', () => {
  it('redirige un visiteur vers la connexion', () => {
    renderAt(protectedPage, {
      path: '/admin',
      extraRoutes: [{ path: '/admin/login', text: 'page de connexion' }],
    })

    expect(screen.getByText('page de connexion')).toBeInTheDocument()
  })

  it('affiche la page à un administrateur', () => {
    signIn('ADMIN')

    renderAt(protectedPage, { path: '/admin' })

    expect(screen.getByText('contenu admin')).toBeInTheDocument()
  })

  it('affiche la page à un éditeur', () => {
    signIn('EDITOR')

    renderAt(protectedPage, { path: '/admin' })

    expect(screen.getByText('contenu admin')).toBeInTheDocument()
  })

  it('refuse l’accès à un artiste', () => {
    signIn('ARTIST')

    renderAt(protectedPage, { path: '/admin' })

    expect(screen.queryByText('contenu admin')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /accès réservé/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se déconnecter/i })).toBeInTheDocument()
  })
})
