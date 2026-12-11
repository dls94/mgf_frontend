import { afterEach, describe, expect, it, vi } from 'vitest'

import { jsonResponse, mockFetch } from '../../test/fetch'
import { royaltiesApi } from './admin'

afterEach(() => vi.unstubAllGlobals())

describe('API revenus', () => {
  it('envoie le fichier brut avec son nom', async () => {
    const fetchMock = mockFetch(jsonResponse({ line_count: 2 }, 201))
    const file = new File(['a,b'], 'results.csv', { type: 'text/csv' })

    await royaltiesApi.importReport(file)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain('/admin/royalties/imports?filename=results.csv')
    expect(init.method).toBe('POST')
    expect(init.body).toBe(file)
    expect(init.headers['Content-Type']).toBe('text/csv')
  })

  it('passe les filtres renseignés dans la requête du dashboard', async () => {
    const fetchMock = mockFetch(jsonResponse({}))

    await royaltiesApi.dashboard({ artist: 'Roxy Olua', start: '2026-01', store: '' })

    expect(fetchMock.mock.calls[0][0]).toContain(
      '/admin/royalties/dashboard?limit=10&artist=Roxy+Olua&start=2026-01',
    )
  })

  it('télécharge l’export en fichier', async () => {
    const blob = new Blob(['csv'])
    mockFetch({ ...jsonResponse(null), blob: vi.fn().mockResolvedValue(blob) } as never)

    expect(await royaltiesApi.exportCsv({ artist: 'Paola Adams' })).toBe(blob)
  })
})
