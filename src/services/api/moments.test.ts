import { afterEach, describe, expect, it, vi } from 'vitest'

import { getMomentsPage } from './moments'

afterEach(() => vi.unstubAllGlobals())

describe('getMomentsPage', () => {
  it('renvoie null quand la présentation n’existe pas encore', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: 'Page introuvable.' }), { status: 404 }),
      ),
    )

    await expect(getMomentsPage()).resolves.toBeNull()
  })

  it('propage les autres erreurs', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 500 })))

    await expect(getMomentsPage()).rejects.toThrow()
  })
})
