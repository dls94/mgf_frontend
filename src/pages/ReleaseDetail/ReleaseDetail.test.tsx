import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getArtist } from '../../services/api/artists'
import { ApiError } from '../../services/api/client'
import { getRelease } from '../../services/api/releases'
import type { Release } from '../../types/release'
import ReleaseDetail from './ReleaseDetail'

vi.mock('../../services/api/artists', () => ({ getArtist: vi.fn() }))
vi.mock('../../services/api/releases', () => ({ getRelease: vi.fn() }))

const release: Release = {
  id: 'r1',
  title: 'TVM',
  artist_id: 'a1',
  release_type: 'SINGLE',
  release_date: '2025-10-31',
  cover_url: 'https://example.com/tvm.jpg',
  spotify_url: 'https://open.spotify.com/album/tvm',
  smart_link_url: 'https://ampl.ink/paolaadams/release/tvm',
  tracks: [
    { track_number: 1, title: 'TVM', duration_seconds: 185, isrc: null },
    { track_number: 2, title: 'TVM (instrumentale)', duration_seconds: 62, isrc: null },
  ],
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getRelease).mockResolvedValue(release)
  vi.mocked(getArtist).mockResolvedValue({
    id: 'a1',
    name: 'Paola Adams',
    bio: null,
    spotify_url: null,
    instagram_url: null,
    picture_url: null,
    is_former: false,
  })
})

function renderDetail(url = '/releases/r1') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/releases/:id" element={<ReleaseDetail />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ReleaseDetail', () => {
  it('charge la sortie demandée dans l’URL', async () => {
    renderDetail()

    expect(await screen.findByRole('heading', { name: 'TVM', level: 1 })).toBeInTheDocument()
    expect(getRelease).toHaveBeenCalledWith('r1')
  })

  it('affiche la pochette, le format et la date de sortie', async () => {
    renderDetail()

    expect(await screen.findByRole('img', { name: 'Pochette de TVM' })).toHaveAttribute(
      'src',
      'https://example.com/tvm.jpg',
    )
    expect(screen.getByText('Single')).toBeInTheDocument()
    expect(screen.getByText(/31 octobre 2025/)).toBeInTheDocument()
  })

  it('renvoie vers la page de l’artiste', async () => {
    renderDetail()

    expect(await screen.findByRole('link', { name: 'Paola Adams' })).toHaveAttribute(
      'href',
      '/artists/a1',
    )
  })

  it('met en avant les liens d’écoute, smart link en premier', async () => {
    renderDetail()

    const links = within(await screen.findByRole('list', { name: 'Écouter' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://ampl.ink/paolaadams/release/tvm',
      'https://open.spotify.com/album/tvm',
    ])
    expect(links[0]).toHaveTextContent('Toutes les plateformes')
    expect(links[1]).toHaveTextContent('Spotify')
    expect(links[0]).toHaveAttribute('target', '_blank')
  })

  it('n’affiche pas de bloc d’écoute sans lien', async () => {
    vi.mocked(getRelease).mockResolvedValue({ ...release, spotify_url: null, smart_link_url: null })
    renderDetail()

    await screen.findByRole('heading', { name: 'TVM', level: 1 })
    expect(screen.queryByRole('list', { name: 'Écouter' })).not.toBeInTheDocument()
  })

  it('affiche la liste des titres avec leur durée', async () => {
    renderDetail()

    const tracklist = await screen.findByRole('list', { name: 'Titres' })
    const items = within(tracklist).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('TVM')
    expect(items[0]).toHaveTextContent('3:05')
    expect(items[1]).toHaveTextContent('1:02')
  })

  it('affiche le nom seul quand l’artiste est introuvable', async () => {
    vi.mocked(getRelease).mockResolvedValue({ ...release, artist_id: null })
    renderDetail()

    await screen.findByRole('heading', { name: 'TVM', level: 1 })
    expect(getArtist).not.toHaveBeenCalled()
    expect(screen.queryByRole('link', { name: 'Paola Adams' })).not.toBeInTheDocument()
  })

  it('indique une sortie introuvable (ou non publiée)', async () => {
    vi.mocked(getRelease).mockRejectedValue(new ApiError(404, 'Release not found'))
    renderDetail('/releases/inconnue')

    expect(await screen.findByRole('heading', { name: 'Sortie introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /toutes les sorties/i })).toHaveAttribute('href', '/releases')
  })

  it('signale une erreur de chargement', async () => {
    vi.mocked(getRelease).mockRejectedValue(new ApiError(0, 'Serveur injoignable.'))
    renderDetail()

    expect(await screen.findByRole('alert')).toHaveTextContent(/impossible de charger cette sortie/i)
  })
})
