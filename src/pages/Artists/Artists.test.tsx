import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getArtists } from '../../services/api/artists'
import Artists from './Artists'

vi.mock('../../services/api/artists', () => ({ getArtists: vi.fn() }))

const artists = [
  {
    id: 'artist-1',
    name: 'Echo Urbain',
    bio: 'Artiste indépendant.',
    spotify_url: null,
    instagram_url: null,
    picture_url: 'https://example.com/echo-urbain.jpg',
  },
  {
    id: 'artist-2',
    name: 'Magnify Soul',
    bio: 'Projet soul.',
    spotify_url: null,
    instagram_url: null,
    picture_url: null,
  },
]

beforeEach(() => {
  vi.mocked(getArtists).mockResolvedValue(artists)
})

describe('Artists', () => {
  it('affiche le titre de la page', () => {
    render(<Artists />)

    expect(screen.getByRole('heading', { name: /artistes/i, level: 1 })).toBeInTheDocument()
  })

  it('affiche les artistes récupérés depuis l’API', async () => {
    render(<Artists />)

    expect(await screen.findByRole('heading', { name: 'Echo Urbain' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Magnify Soul' })).toBeInTheDocument()
  })

  it('indique quand aucun artiste n’est encore présenté', async () => {
    vi.mocked(getArtists).mockResolvedValue([])
    render(<Artists />)

    expect(await screen.findByText(/aucun artiste/i)).toBeInTheDocument()
  })

  it('signale une erreur de chargement', async () => {
    vi.mocked(getArtists).mockRejectedValue(new Error('down'))
    render(<Artists />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/impossible de charger les artistes/i)
  })
})
