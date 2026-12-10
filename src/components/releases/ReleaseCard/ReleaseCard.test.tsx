import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import ReleaseCard from './ReleaseCard'

const release = {
  id: 'release-1',
  title: 'Horizons',
  artist_id: 'artist-1',
  release_type: 'ALBUM' as const,
  release_date: '2026-03-15',
  cover_url: 'https://example.com/horizons.jpg',
}

describe('ReleaseCard', () => {
  it('affiche le titre, l’artiste, le format et l’année', () => {
    render(
      <MemoryRouter>
        <ReleaseCard release={release} artistName="Léo Disco" />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Horizons' })).toBeInTheDocument()
    expect(screen.getByText('Léo Disco')).toBeInTheDocument()
    expect(screen.getByText('Album · 2026')).toBeInTheDocument()
  })

  it('affiche la cover quand elle existe', () => {
    render(
      <MemoryRouter>
        <ReleaseCard release={release} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('img', { name: /horizons/i })).toHaveAttribute('src', release.cover_url)
  })

  it('affiche un visuel de remplacement sans cover', () => {
    render(
      <MemoryRouter>
        <ReleaseCard release={{ ...release, cover_url: null }} />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(document.querySelector('.release-card__placeholder')).toBeInTheDocument()
  })

  it('propose d’écouter la sortie quand un lien Spotify existe', () => {
    render(
      <MemoryRouter>
        <ReleaseCard release={{ ...release, spotify_url: 'https://open.spotify.com/album/x' }} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /écouter horizons/i })).toHaveAttribute(
      'href',
      'https://open.spotify.com/album/x',
    )
  })

  it('ouvre la page de la sortie', () => {
    render(
      <MemoryRouter>
        <ReleaseCard release={release} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Horizons' })).toHaveAttribute('href', '/releases/release-1')
  })

  it('préfère le smart link pour écouter', () => {
    render(
      <MemoryRouter>
        <ReleaseCard
          release={{
            ...release,
            spotify_url: 'https://open.spotify.com/album/x',
            smart_link_url: 'https://ampl.ink/x',
          }}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /écouter horizons/i })).toHaveAttribute(
      'href',
      'https://ampl.ink/x',
    )
  })
})
