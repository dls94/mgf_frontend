// Appels du back-office. Toutes ces routes exigent un administrateur connecté.
import type { Artist } from '../../types/artist'
import type { UserRole } from '../../types/auth'
import type { ContactMessage } from '../../types/contact'
import type { Event, EventType } from '../../types/event'
import type { Moment, SitePage } from '../../types/moment'
import type { News } from '../../types/news'
import type { Release, ReleaseType } from '../../types/release'
import type {
  RoyaltyDashboard,
  RoyaltyFilters,
  RoyaltyImport,
} from '../../types/royalty'
import type { User } from '../../types/user'
import { ApiError, apiRequest } from './client'

// --- Artistes -----------------------------------------------------------------

export interface ArtistPayload {
  name: string
  bio: string | null
  spotify_url: string | null
  instagram_url: string | null
  picture_url: string | null
  is_former: boolean
}

export const artistsApi = {
  list: () => apiRequest<Artist[]>('/artists'),
  get: (id: string) => apiRequest<Artist>(`/artists/${id}`),
  create: (data: ArtistPayload) => apiRequest<Artist>('/artists', { method: 'POST', body: data }),
  update: (id: string, data: Partial<ArtistPayload>) =>
    apiRequest<Artist>(`/artists/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/artists/${id}`, { method: 'DELETE' }),
}

// --- Sorties ------------------------------------------------------------------

export interface ReleasePayload {
  title: string
  artist_id: string | null
  release_type: ReleaseType
  release_date: string
  cover_url?: string | null
  upc?: string | null
  spotify_url?: string | null
  smart_link_url?: string | null
}

export interface TrackPayload {
  title: string
  duration_seconds: number
  isrc: string | null
}

export const releasesApi = {
  list: () => apiRequest<Release[]>('/admin/releases'),
  get: (id: string) => apiRequest<Release>(`/admin/releases/${id}`),
  create: (data: ReleasePayload) =>
    apiRequest<Release>('/releases', { method: 'POST', body: data }),
  update: (id: string, data: Partial<ReleasePayload>) =>
    apiRequest<Release>(`/releases/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/releases/${id}`, { method: 'DELETE' }),
  replaceTracks: (id: string, tracks: TrackPayload[]) =>
    apiRequest<Release>(`/admin/releases/${id}/tracks`, { method: 'PUT', body: tracks }),
  publish: (id: string) => apiRequest<Release>(`/admin/releases/${id}/publish`, { method: 'POST' }),
  unpublish: (id: string) =>
    apiRequest<Release>(`/admin/releases/${id}/unpublish`, { method: 'POST' }),
  getFeatured: () => apiRequest<Release | null>('/releases/featured'),
  feature: (id: string) => apiRequest<Release>(`/releases/${id}/featured`, { method: 'PUT' }),
  unfeature: (id: string) =>
    apiRequest<Release>(`/releases/${id}/featured`, { method: 'DELETE' }),
}

// --- Événements ---------------------------------------------------------------

export interface EventPayload {
  title: string
  description: string
  event_type: EventType
  event_date: string
  artist_id: string | null
  venue_name: string | null
  city: string | null
  ticket_url: string | null
  cover_image_url: string | null
}

export const eventsApi = {
  list: () => apiRequest<Event[]>('/admin/events'),
  get: (id: string) => apiRequest<Event>(`/admin/events/${id}`),
  create: (data: EventPayload) => apiRequest<Event>('/events', { method: 'POST', body: data }),
  update: (id: string, data: Partial<EventPayload>) =>
    apiRequest<Event>(`/events/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/events/${id}`, { method: 'DELETE' }),
  publish: (id: string) => apiRequest<Event>(`/admin/events/${id}/publish`, { method: 'POST' }),
  unpublish: (id: string) =>
    apiRequest<Event>(`/admin/events/${id}/unpublish`, { method: 'POST' }),
}

// --- Utilisateurs -------------------------------------------------------------

export interface UserCreatePayload {
  email: string
  password: string
  role: UserRole
  artist_id: string | null
}

export interface UserUpdatePayload {
  email?: string
  role?: UserRole
  artist_id?: string | null
  is_active?: boolean
}

export const usersApi = {
  list: () => apiRequest<User[]>('/users'),
  get: (id: string) => apiRequest<User>(`/users/${id}`),
  create: (data: UserCreatePayload) => apiRequest<User>('/users', { method: 'POST', body: data }),
  update: (id: string, data: UserUpdatePayload) =>
    apiRequest<User>(`/users/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
}

// --- Actualités ---------------------------------------------------------------

export interface NewsPayload {
  title: string
  content: string
  cover_image_url: string | null
  link_url: string | null
}

export const newsApi = {
  list: () => apiRequest<News[]>('/admin/news'),
  get: (id: string) => apiRequest<News>(`/admin/news/${id}`),
  create: (data: NewsPayload) => apiRequest<News>('/admin/news', { method: 'POST', body: data }),
  update: (id: string, data: Partial<NewsPayload>) =>
    apiRequest<News>(`/admin/news/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/admin/news/${id}`, { method: 'DELETE' }),
  publish: (id: string) => apiRequest<News>(`/admin/news/${id}/publish`, { method: 'POST' }),
  unpublish: (id: string) => apiRequest<News>(`/admin/news/${id}/unpublish`, { method: 'POST' }),
}

// --- Messages de contact ------------------------------------------------------

export const messagesApi = {
  list: () => apiRequest<ContactMessage[]>('/admin/contact-messages'),
  get: (id: string) => apiRequest<ContactMessage>(`/admin/contact-messages/${id}`),
  markAsRead: (id: string) =>
    apiRequest<ContactMessage>(`/admin/contact-messages/${id}/read`, { method: 'POST' }),
  remove: (id: string) => apiRequest(`/admin/contact-messages/${id}`, { method: 'DELETE' }),
}

// --- Magnify Moment -----------------------------------------------------------

export interface MomentPayload {
  guest_name: string
  youtube_url: string
  title: string | null
  description: string | null
  recorded_on: string | null
}

export const momentsApi = {
  list: () => apiRequest<Moment[]>('/admin/moments'),
  get: (id: string) => apiRequest<Moment>(`/admin/moments/${id}`),
  create: (data: MomentPayload) =>
    apiRequest<Moment>('/admin/moments', { method: 'POST', body: data }),
  update: (id: string, data: Partial<MomentPayload>) =>
    apiRequest<Moment>(`/admin/moments/${id}`, { method: 'PATCH', body: data }),
  remove: (id: string) => apiRequest(`/admin/moments/${id}`, { method: 'DELETE' }),
  publish: (id: string) => apiRequest<Moment>(`/admin/moments/${id}/publish`, { method: 'POST' }),
  unpublish: (id: string) =>
    apiRequest<Moment>(`/admin/moments/${id}/unpublish`, { method: 'POST' }),
}

// --- Pages de contenu ---------------------------------------------------------

export const pagesApi = {
  /** null tant que la page n'a jamais été enregistrée. */
  get: async (slug: string): Promise<SitePage | null> => {
    try {
      return await apiRequest<SitePage>(`/pages/${slug}`)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null
      throw err
    }
  },
  save: (slug: string, data: { title: string; body: string }) =>
    apiRequest<SitePage>(`/admin/pages/${slug}`, { method: 'PUT', body: data }),
}

// --- Revenus DistroKid ---------------------------------------------------------

function royaltyQuery(filters: RoyaltyFilters, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams(extra)
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

export const royaltiesApi = {
  dashboard: (filters: RoyaltyFilters = {}, limit = 10) =>
    apiRequest<RoyaltyDashboard>(
      `/admin/royalties/dashboard${royaltyQuery(filters, { limit: String(limit) })}`,
    ),
  imports: () => apiRequest<RoyaltyImport[]>('/admin/royalties/imports'),
  importReport: (file: File) =>
    apiRequest<RoyaltyImport>(
      `/admin/royalties/imports?${new URLSearchParams({ filename: file.name })}`,
      { method: 'POST', rawBody: file, contentType: 'text/csv' },
    ),
  exportCsv: (filters: RoyaltyFilters = {}) =>
    apiRequest<Blob>(`/admin/royalties/export${royaltyQuery(filters)}`, { asBlob: true }),
}
