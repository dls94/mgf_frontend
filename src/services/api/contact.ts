import { apiRequest } from './client'

export interface ContactPayload {
  name: string
  email: string
  subject: string | null
  message: string
  /** Pot de miel anti-spam : toujours vide pour un humain. */
  website: string
}

export function sendContactMessage(payload: ContactPayload): Promise<void> {
  return apiRequest<void>('/contact', { method: 'POST', body: payload })
}
