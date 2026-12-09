import { afterEach, describe, expect, it, vi } from 'vitest'

import { jsonResponse, mockFetch } from '../../test/fetch'
import {
  ApiError,
  apiGet,
  apiRequest,
  setAuthToken,
  setUnauthorizedHandler,
} from './client'

afterEach(() => {
  setAuthToken(null)
  setUnauthorizedHandler(null)
  vi.unstubAllGlobals()
})

describe('apiGet', () => {
  it('appelle l’API et retourne les données JSON', async () => {
    const response = { id: '123', name: 'Magnify' }
    mockFetch(jsonResponse(response))

    await expect(apiGet('/artists/123')).resolves.toEqual(response)

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/artists/123'),
      expect.objectContaining({ method: 'GET' }),
    )
  })
})

describe('apiRequest', () => {
  it('envoie le corps en JSON et le jeton d’accès', async () => {
    const fetchMock = mockFetch(jsonResponse({ id: '1' }, 201))
    setAuthToken('jeton-123')

    await apiRequest('/admin/news', { method: 'POST', body: { title: 'Hello' } })

    const [, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ title: 'Hello' }))
    expect(init.headers).toMatchObject({
      'Content-Type': 'application/json',
      Authorization: 'Bearer jeton-123',
    })
  })

  it('retourne undefined pour une réponse 204', async () => {
    mockFetch({ ok: true, status: 204, json: vi.fn() })

    await expect(apiRequest('/users/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('lève une ApiError avec le message de l’API', async () => {
    mockFetch(jsonResponse({ detail: 'Un utilisateur avec cet email existe déjà.' }, 409))

    const error = await apiRequest('/users', { method: 'POST', body: {} }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(409)
    expect(error.message).toBe('Un utilisateur avec cet email existe déjà.')
  })

  it('traduit les erreurs de validation 422 en message lisible', async () => {
    mockFetch(
      jsonResponse(
        { detail: [{ loc: ['body', 'email'], msg: 'value is not a valid email address' }] },
        422,
      ),
    )

    const error = await apiRequest('/users', { method: 'POST', body: {} }).catch((e) => e)

    expect(error.message).toBe('Données invalides (email).')
  })

  it('prévient la session quand l’API répond 401 avec un jeton', async () => {
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    setAuthToken('jeton-expiré')
    mockFetch(jsonResponse({ detail: 'Token invalide' }, 401))

    await expect(apiRequest('/admin/news')).rejects.toBeInstanceOf(ApiError)
    expect(onUnauthorized).toHaveBeenCalled()
  })

  it('signale une API injoignable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const error = await apiRequest('/artists').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(0)
    expect(error.message).toMatch(/serveur injoignable/i)
  })
})
