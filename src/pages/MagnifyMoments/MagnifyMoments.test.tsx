import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getMomentsPage, getPublishedMoments } from '../../services/api/moments'
import MagnifyMoments from './MagnifyMoments'

vi.mock('../../services/api/moments', () => ({
  getPublishedMoments: vi.fn(),
  getMomentsPage: vi.fn(),
}))

const moment = {
  id: 'm1',
  guest_name: 'Jane Doe',
  youtube_url: 'https://youtu.be/dQw4w9WgXcQ',
  youtube_video_id: 'dQw4w9WgXcQ',
  thumbnail_url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
  title: 'Session acoustique',
  description: null,
  recorded_on: '2026-06-01',
  is_published: true,
  published_at: '2026-06-02T10:00:00Z',
  created_at: '2026-06-01T10:00:00Z',
}

beforeEach(() => {
  vi.mocked(getPublishedMoments).mockResolvedValue([moment])
  vi.mocked(getMomentsPage).mockResolvedValue({
    slug: 'magnify-moment',
    title: 'Magnify Moment',
    body: 'Premier paragraphe.\n\nDeuxième paragraphe.',
    updated_at: '2026-12-10T10:00:00Z',
  })
})

describe('Magnify Moments', () => {
  it('affiche la présentation saisie dans le back-office', async () => {
    render(<MagnifyMoments />)

    expect(screen.getByRole('heading', { name: 'Magnify Moment', level: 1 })).toBeInTheDocument()
    expect(await screen.findByText('Premier paragraphe.')).toBeInTheDocument()
    expect(screen.getByText('Deuxième paragraphe.')).toBeInTheDocument()
  })

  it('n’affiche pas de texte au-dessus du logo', () => {
    render(<MagnifyMoments />)

    expect(screen.queryByText(/une émission magnify music/i)).not.toBeInTheDocument()
  })

  it('affiche un texte par défaut si la présentation n’est pas encore rédigée', async () => {
    vi.mocked(getMomentsPage).mockResolvedValue(null)
    render(<MagnifyMoments />)

    expect(await screen.findByText(/émission musicale gospel/i)).toBeInTheDocument()
  })

  it('chaque passage renvoie vers sa vidéo YouTube', async () => {
    render(<MagnifyMoments />)

    const link = await screen.findByRole('link', { name: /jane doe/i })
    expect(link).toHaveAttribute('href', 'https://youtu.be/dQw4w9WgXcQ')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveTextContent('Session acoustique')
    expect(link.querySelector('img')).toHaveAttribute('src', moment.thumbnail_url)
  })

  it('indique quand aucun passage n’est encore en ligne', async () => {
    vi.mocked(getPublishedMoments).mockResolvedValue([])
    render(<MagnifyMoments />)

    expect(await screen.findByText(/premiers passages arrivent bientôt/i)).toBeInTheDocument()
  })

  it('signale une erreur de chargement des passages', async () => {
    vi.mocked(getPublishedMoments).mockRejectedValue(new Error('down'))
    render(<MagnifyMoments />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/impossible de charger les passages/i)
  })
})
