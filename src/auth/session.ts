import type { AuthenticatedUser } from '../types/auth'

const STORAGE_KEY = 'magnify.session'

export interface Session {
  token: string
  user: AuthenticatedUser
}

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}

/** Session enregistrée, ou null si absente, illisible ou expirée. */
export function loadSession(): Session | null {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    const session = JSON.parse(raw) as Session

    if (!session.token || !session.user || isTokenExpired(session.token)) {
      clearSession()
      return null
    }

    return session
  } catch {
    clearSession()
    return null
  }
}

/** Lit la date d'expiration (claim exp) du JWT, sans vérifier la signature. */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { exp } = JSON.parse(json) as { exp?: number }

    return typeof exp !== 'number' || exp * 1000 <= Date.now()
  } catch {
    return true
  }
}
