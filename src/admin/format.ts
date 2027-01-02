const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })
const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDate(value: string): string {
  // Une date seule (AAAA-MM-JJ) est lue en heure locale pour ne pas décaler le jour.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
  return dateFormatter.format(date)
}

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value))
}

/** Date ISO → valeur d'un <input type="datetime-local"> (heure locale). */
export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

/** Valeur d'un <input type="datetime-local"> → date ISO avec fuseau (UTC). */
export function fromDateTimeLocal(value: string): string {
  return new Date(value).toISOString()
}

export const RELEASE_TYPE_LABELS = { SINGLE: 'Single', EP: 'EP', ALBUM: 'Album' } as const

export const EVENT_TYPE_LABELS = {
  CONCERT: 'Concert',
  FESTIVAL: 'Festival',
  RELEASE_PARTY: 'Release party',
  NEWS: 'Annonce',
} as const

export const ROLE_LABELS = {
  ADMIN: 'Administrateur',
  EDITOR: 'Éditeur',
  ARTIST: 'Artiste',
} as const

export const ROLE_HINTS = {
  ADMIN: 'Accès complet : contenu du site, revenus, messages et comptes.',
  EDITOR: 'Gère le contenu du site, sans accès aux revenus, aux messages ni aux comptes.',
  ARTIST: 'Pas d’accès au back-office. L’espace artiste arrive plus tard.',
} as const
