import type { ReleaseType } from '../types/release'

export const RELEASE_TYPE_LABELS: Record<ReleaseType, string> = {
  SINGLE: 'Single',
  EP: 'EP',
  ALBUM: 'Album',
}

/** « 2027-10-15T20:00:00 » → « 15.10.27 », sans dépendre du fuseau horaire. */
export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return `${day}.${month}.${year.slice(2)}`
}

/** « 2027-10-15T20:00:00 » → « 15 octobre 2027 ». */
export function formatLongDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(year, month - 1, day),
  )
}

/** Coupe un texte trop long à la fin d'un mot. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).trimEnd()}…`
}

/** Des plus récentes aux plus anciennes. */
export function newestFirst<T extends { release_date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.release_date.localeCompare(a.release_date))
}

/** « 2026-06-20T20:00:00 » → « 20 juin 2026 · 20h00 » (heure locale de l'événement). */
export function formatEventDateTime(isoDate: string): string {
  const time = isoDate.slice(11, 16)
  const date = formatLongDate(isoDate)
  return time ? `${date} · ${time.replace(':', 'h')}` : date
}
