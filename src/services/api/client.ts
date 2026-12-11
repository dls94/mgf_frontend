const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

/** Erreur renvoyée par l'API, avec un message lisible en français. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  /** Corps envoyé tel quel (fichier), avec son type de contenu. */
  rawBody?: Blob | string
  contentType?: string
  /** Renvoie la réponse brute en Blob (téléchargement de fichier). */
  asBlob?: boolean
}

let authToken: string | null = null
let onUnauthorized: (() => void) | null = null

/** Jeton d'accès envoyé avec chaque requête (null pour les visiteurs). */
export function setAuthToken(token: string | null): void {
  authToken = token
}

/** Appelé quand l'API refuse le jeton (session expirée ou révoquée). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

export async function apiRequest<T = void>(
  path: string,
  { method = 'GET', body, rawBody, contentType, asBlob = false }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}

  if (rawBody !== undefined) {
    headers['Content-Type'] = contentType ?? 'application/octet-stream'
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
    })
  } catch {
    throw new ApiError(0, 'Serveur injoignable. Vérifiez que l’API est démarrée.')
  }

  if (!response.ok) {
    const message = await readErrorMessage(response)

    if (response.status === 401 && authToken) {
      onUnauthorized?.()
    }

    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  if (asBlob) {
    return response.blob() as Promise<T>
  }

  return response.json() as Promise<T>
}

export function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path, { method: 'GET' })
}

interface ValidationIssue {
  loc?: (string | number)[]
  msg?: string
}

async function readErrorMessage(response: Response): Promise<string> {
  let detail: unknown

  try {
    detail = ((await response.json()) as { detail?: unknown }).detail
  } catch {
    detail = undefined
  }

  if (typeof detail === 'string' && detail) {
    return detail
  }

  if (Array.isArray(detail)) {
    const fields = (detail as ValidationIssue[])
      .map((issue) => issue.loc?.filter((part) => part !== 'body').join('.'))
      .filter(Boolean)
    const unique = [...new Set(fields)]
    return unique.length > 0
      ? `Données invalides (${unique.join(', ')}).`
      : 'Données invalides.'
  }

  return `La requête a échoué (${response.status}).`
}
