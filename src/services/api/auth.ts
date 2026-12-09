import type { AuthenticatedUser, TokenResponse } from '../../types/auth'
import { apiRequest } from './client'

export function login(email: string, password: string): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function getMe(): Promise<AuthenticatedUser> {
  return apiRequest<AuthenticatedUser>('/auth/me')
}
