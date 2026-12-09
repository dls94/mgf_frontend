import { afterEach, describe, expect, it, vi } from 'vitest'

import { jsonResponse, mockFetch } from '../../test/fetch'
import { sendContactMessage } from './contact'
import { getPublishedNews } from './news'
import { getFeaturedRelease } from './releases'

afterEach(() => vi.unstubAllGlobals())

describe('getFeaturedRelease', () => {
  it('récupère la sortie à la une', async () => {
    const release = { id: 'r1', title: 'Écho Urbain' }
    const fetchMock = mockFetch(jsonResponse(release))

    await expect(getFeaturedRelease()).resolves.toEqual(release)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/releases\/featured$/),
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('renvoie null quand aucune sortie n’est à la une', async () => {
    mockFetch(jsonResponse(null))

    await expect(getFeaturedRelease()).resolves.toBeNull()
  })
})

describe('getPublishedNews', () => {
  it('récupère les actualités publiées', async () => {
    const news = [{ id: 'n1', title: 'Nouveau clip' }]
    const fetchMock = mockFetch(jsonResponse(news))

    await expect(getPublishedNews()).resolves.toEqual(news)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/news$/),
      expect.objectContaining({ method: 'GET' }),
    )
  })
})

describe('sendContactMessage', () => {
  it('envoie le message avec le pot de miel', async () => {
    const fetchMock = mockFetch(jsonResponse({ detail: 'Message envoyé.' }, 202))
    const payload = {
      name: 'Léa',
      email: 'lea@example.com',
      subject: 'Booking',
      message: 'Bonjour',
      website: '',
    }

    await sendContactMessage(payload)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toMatch(/\/contact$/)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual(payload)
  })

  it('remonte l’erreur de l’API', async () => {
    mockFetch(jsonResponse({ detail: 'Adresse e-mail invalide.' }, 422))

    await expect(
      sendContactMessage({ name: 'a', email: 'x', subject: null, message: 'b', website: '' }),
    ).rejects.toThrow('Adresse e-mail invalide.')
  })
})
