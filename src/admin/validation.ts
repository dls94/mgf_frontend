export type FormErrors<T> = Partial<Record<keyof T, string>>

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function isUrl(value: string): boolean {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** "3:25" ou "205" → 205 secondes ; null si invalide ou nul. */
export function parseDuration(value: string): number | null {
  const text = value.trim()
  let seconds: number

  if (/^\d+$/.test(text)) {
    seconds = Number(text)
  } else {
    const match = /^(\d+):([0-5]\d)$/.exec(text)
    if (!match) {
      return null
    }
    seconds = Number(match[1]) * 60 + Number(match[2])
  }

  return seconds > 0 ? seconds : null
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

/** Texte saisi → valeur envoyée à l'API (chaîne vide = null). */
export function emptyToNull(value: string): string | null {
  const text = value.trim()
  return text ? text : null
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.values(errors).some(Boolean)
}

/** Lien vers une vidéo YouTube (youtube.com/watch, youtu.be, /live, /shorts, /embed). */
export function isYoutubeUrl(value: string): boolean {
  if (!isUrl(value)) return false
  const url = new URL(value.trim())
  const host = url.hostname.toLowerCase()
  const id = /^[A-Za-z0-9_-]{11}$/
  if (host === 'youtu.be') return id.test(url.pathname.split('/')[1] ?? '')
  if (!['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) return false
  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length === 1 && parts[0] === 'watch') return id.test(url.searchParams.get('v') ?? '')
  return parts.length >= 2 && ['live', 'embed', 'shorts', 'v'].includes(parts[0]) && id.test(parts[1])
}
