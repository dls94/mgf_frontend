import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getArtists } from '../../services/api/artists'
import { getReleases } from '../../services/api/releases'
import Releases from './Releases'

vi.mock('../../services/api/artists', () => ({ getArtists: vi.fn() }))
vi.mock('../../services/api/releases', () => ({ getReleases: vi.fn() }))

const releases = [
  {
    id: 'release-1',
    title: 'Horizons',
    artist_id: 'artist-1',
    release_type: 'ALBUM' as const,
    release_date: '2026-03-15',
    cover_url: 'https://example.com/horizons.jpg',
  },
  {
    id: 'release-2',
    title: 'Nuit Blanche',
    artist_id: 'artist-2',
    release_type: 'SINGLE' as const,
    release_date: '2026-04-01',
    cover_url: null,
  },
]

beforeEach(() => {
  vi.mocked(getReleases).mockResolvedValue(releases)
  vi.mocked(getArtists).mockResolvedValue([
    { id: 'artist-1', name: 'Léo Disco', bio: null, spotify_url: null, instagram_url: null, picture_url: null, is_former: false },
  ])
})

describe('Releases', () => {
  it('affiche le titre de la page', () => {
    render(
      <MemoryRouter>
        <Releases />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /sorties/i, level: 1 })).toBeInTheDocument()
  })

  it('affiche les sorties, de la plus récente à la plus ancienne', async () => {
    render(
      <MemoryRouter>
        <Releases />
      </MemoryRouter>,
    )

    const titles = await screen.findAllByRole('heading', { level: 3 })
    expect(titles.map((title) => title.textContent)).toEqual(['Nuit Blanche', 'Horizons'])
    expect(await screen.findByText('Léo Disco')).toBeInTheDocument()
  })

  it('indique un catalogue vide', async () => {
    vi.mocked(getReleases).mockResolvedValue([])
    render(
      <MemoryRouter>
        <Releases />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/catalogue arrive bientôt/i)).toBeInTheDocument()
  })

  it('signale une erreur de chargement', async () => {
    vi.mocked(getReleases).mockRejectedValue(new Error('down'))
    render(
      <MemoryRouter>
        <Releases />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(/impossible de charger le catalogue/i)
  })
})
