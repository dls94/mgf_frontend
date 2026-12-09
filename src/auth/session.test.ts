import { afterEach, describe, expect, it } from 'vitest'

import { clearSession, isTokenExpired, loadSession, saveSession } from './session'

function tokenExpiringIn(seconds: number): string {
  const payload = btoa(JSON.stringify({ sub: 'u1', exp: Math.floor(Date.now() / 1000) + seconds }))
  return `header.${payload}.signature`
}

const user = { id: 'u1', email: 'admin@magnify.music', role: 'ADMIN' as const }

afterEach(() => localStorage.clear())

describe('session', () => {
  it('enregistre puis relit la session', () => {
    const token = tokenExpiringIn(3600)

    saveSession({ token, user })

    expect(loadSession()).toEqual({ token, user })
  })

  it('ignore une session expirée et la supprime', () => {
    saveSession({ token: tokenExpiringIn(-10), user })

    expect(loadSession()).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('ignore une session illisible', () => {
    localStorage.setItem('magnify.session', '{pas du json')

    expect(loadSession()).toBeNull()
  })

  it('supprime la session', () => {
    saveSession({ token: tokenExpiringIn(3600), user })

    clearSession()

    expect(loadSession()).toBeNull()
  })

  it('considère un jeton sans date d’expiration lisible comme expiré', () => {
    expect(isTokenExpired('pas-un-jwt')).toBe(true)
  })
})
