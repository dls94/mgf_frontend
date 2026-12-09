import { render, screen } from '@testing-library/react'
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
    render(<ReleaseCard release={release} artistName="Léo Disco" />)

    expect(screen.getByRole('heading', { name: 'Horizons' })).toBeInTheDocument()
    expect(screen.getByText('Léo Disco')).toBeInTheDocument()
    expect(screen.getByText('Album · 2026')).toBeInTheDocument()
  })

  it('affiche la cover quand elle existe', () => {
    render(<ReleaseCard release={release} />)

    expect(screen.getByRole('img', { name: /horizons/i })).toHaveAttribute('src', release.cover_url)
  })

  it('affiche un visuel de remplacement sans cover', () => {
    render(<ReleaseCard release={{ ...release, cover_url: null }} />)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(document.querySelector('.release-card__placeholder')).toBeInTheDocument()
  })

  it('propose d’écouter la sortie quand un lien Spotify existe', () => {
    render(
      <ReleaseCard release={{ ...release, spotify_url: 'https://open.spotify.com/album/x' }} />,
    )

    expect(screen.getByRole('link', { name: /écouter horizons/i })).toHaveAttribute(
      'href',
      'https://open.spotify.com/album/x',
    )
  })
})
