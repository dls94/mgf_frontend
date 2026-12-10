import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getArtist } from '../../services/api/artists'
import { ApiError } from '../../services/api/client'
import { getReleases } from '../../services/api/releases'
import type { Artist } from '../../types/artist'
import ArtistDetail from './ArtistDetail'

vi.mock('../../services/api/artists', () => ({ getArtist: vi.fn() }))
vi.mock('../../services/api/releases', () => ({ getReleases: vi.fn() }))

const artist: Artist = {
  id: 'a1',
  name: 'Paola Adams',
  bio: 'Chanteuse gospel.',
  spotify_url: null,
  instagram_url: 'https://www.instagram.com/pvoladams/',
  picture_url: 'https://example.com/paola.jpg',
  is_former: false,
}

const release = (id: string, title: string, artist_id: string, release_date: string) => ({
  id,
  title,
  artist_id,
  release_type: 'SINGLE' as const,
  release_date,
  cover_url: null,
})

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getArtist).mockResolvedValue(artist)
  vi.mocked(getReleases).mockResolvedValue([
    release('r1', 'TVM', 'a1', '2025-10-31'),
    release('r2', 'Éclat', 'a2', '2023-09-01'),
    release('r3', 'Premier pas', 'a1', '2024-01-10'),
  ])
})

function renderDetail(url = '/artists/a1') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/artists/:id" element={<ArtistDetail />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ArtistDetail', () => {
  it('présente l’artiste', async () => {
    renderDetail()

    expect(await screen.findByRole('heading', { name: 'Paola Adams', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Chanteuse gospel.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/pvoladams/',
    )
    expect(getArtist).toHaveBeenCalledWith('a1')
  })

  it('liste ses sorties, de la plus récente à la plus ancienne, avec un lien vers chacune', async () => {
    renderDetail()

    const titles = await screen.findAllByRole('heading', { level: 3 })
    expect(titles.map((title) => title.textContent)).toEqual(['TVM', 'Premier pas'])
    expect(screen.getByRole('link', { name: 'TVM' })).toHaveAttribute('href', '/releases/r1')
  })

  it('signale un ancien artiste du label', async () => {
    vi.mocked(getArtist).mockResolvedValue({ ...artist, is_former: true })
    renderDetail()

    expect(await screen.findByText('Ancien artiste du label')).toBeInTheDocument()
  })

  it('indique un artiste introuvable', async () => {
    vi.mocked(getArtist).mockRejectedValue(new ApiError(404, 'Artist not found'))
    renderDetail('/artists/inconnu')

    expect(await screen.findByRole('heading', { name: 'Artiste introuvable' })).toBeInTheDocument()
  })
})
