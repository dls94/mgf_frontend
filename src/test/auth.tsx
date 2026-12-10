import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { AuthProvider } from '../auth/AuthContext'
import { saveSession } from '../auth/session'
import type { UserRole } from '../types/auth'

export function validToken(): string {
  return `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.s`
}

export function signIn(role: UserRole = 'ADMIN', id = 'admin-1', isOwner = false) {
  const user = { id, email: `${role.toLowerCase()}@magnify.music`, role, is_owner: isOwner }
  saveSession({ token: validToken(), user })
  return user
}

/** Rend un élément sur une route, avec l'authentification et le routeur. */
interface RenderAtOptions {
  path?: string
  url?: string
  extraRoutes?: { path: string; text: string }[]
}

export function renderAt(element: ReactElement, options: RenderAtOptions = {}) {
  const { path = '/', url = path, extraRoutes = [] } = options
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={path} element={element} />
          {extraRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={<p>{route.text}</p>} />
          ))}
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}
