// src/types/auth.ts

export type UserRole = 'ADMIN' | 'EDITOR' | 'ARTIST'

export interface AuthenticatedUser {
  id: string
  email: string
  role: UserRole
  /** Absent des sessions ouvertes avant l'arrivée du compte propriétaire. */
  is_owner?: boolean
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: AuthenticatedUser
}