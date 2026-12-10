import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getCurrentArtists } from '../../services/api/artists'
import Artists from './Artists'

vi.mock('../../services/api/artists', () => ({ getCurrentArtists: vi.fn() }))

const artists = [
  {
    id: 'artist-1',
    name: 'Echo Urbain',
    bio: 'Artiste indépendant.',
    spotify_url: null,
    instagram_url: null,
    picture_url: 'https://example.com/echo-urbain.jpg',
    is_former: false,
  },
  {
    id: 'artist-2',
    name: 'Magnify Soul',
    bio: 'Projet soul.',
    spotify_url: null,
    instagram_url: null,
    picture_url: null,
    is_former: false,
  },
]

beforeEach(() => {
  vi.mocked(getCurrentArtists).mockResolvedValue(artists)
})

describe('Artists', () => {
  it('affiche le titre de la page', () => {
    render(
      <MemoryRouter>
        <Artists />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /artistes/i, level: 1 })).toBeInTheDocument()
  })

  it('affiche les artistes récupérés depuis l’API', async () => {
    render(
      <MemoryRouter>
        <Artists />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Echo Urbain' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Magnify Soul' })).toBeInTheDocument()
  })

  it('ne charge que les artistes actuels pour le roster', async () => {
    render(
      <MemoryRouter>
        <Artists />
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: 'Echo Urbain' })
    expect(getCurrentArtists).toHaveBeenCalled()
  })

  it('indique quand aucun artiste n’est encore présenté', async () => {
    vi.mocked(getCurrentArtists).mockResolvedValue([])
    render(
      <MemoryRouter>
        <Artists />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/aucun artiste/i)).toBeInTheDocument()
  })

  it('signale une erreur de chargement', async () => {
    vi.mocked(getCurrentArtists).mockRejectedValue(new Error('down'))
    render(
      <MemoryRouter>
        <Artists />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(/impossible de charger les artistes/i)
  })
})
