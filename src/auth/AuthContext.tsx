import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { setAuthToken, setUnauthorizedHandler } from '../services/api/client'
import { login as loginRequest } from '../services/api/auth'
import type { AuthenticatedUser } from '../types/auth'
import { clearSession, loadSession, saveSession } from './session'
import type { Session } from './session'

interface AuthContextValue {
  user: AuthenticatedUser | null
  /** Vrai quand la dernière session a été coupée par l'API (jeton expiré). */
  sessionExpired: boolean
  login: (email: string, password: string) => Promise<AuthenticatedUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function initialSession(): Session | null {
  const session = loadSession()
  setAuthToken(session?.token ?? null)
  return session
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(initialSession)
  const [sessionExpired, setSessionExpired] = useState(false)

  const endSession = useCallback(() => {
    clearSession()
    setAuthToken(null)
    setSession(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      endSession()
      setSessionExpired(true)
    })
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginRequest(email, password)
    const next = { token: response.access_token, user: response.user }

    saveSession(next)
    setAuthToken(next.token)
    setSession(next)
    setSessionExpired(false)

    return next.user
  }, [])

  const logout = useCallback(() => {
    endSession()
    setSessionExpired(false)
  }, [endSession])

  const value = useMemo(
    () => ({ user: session?.user ?? null, sessionExpired, login, logout }),
    [session, sessionExpired, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }

  return context
}
