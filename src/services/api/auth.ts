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

export function changePassword(currentPassword: string, newPassword: string): Promise<unknown> {
  return apiRequest('/auth/password', {
    method: 'POST',
    body: { current_password: currentPassword, new_password: newPassword },
  })
}
