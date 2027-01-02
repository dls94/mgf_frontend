import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getArtists } from '../../services/api/artists'
import { getUpcomingEvents } from '../../services/api/events'
import { getPublishedMoments } from '../../services/api/moments'
import { getPublishedNews } from '../../services/api/news'
import { getFeaturedRelease, getReleases } from '../../services/api/releases'
import type { Moment } from '../../types/moment'
import type { Release } from '../../types/release'
import Home from './Home'

vi.mock('../../services/api/artists', () => ({ getArtists: vi.fn() }))
vi.mock('../../services/api/releases', () => ({
  getReleases: vi.fn(),
  getFeaturedRelease: vi.fn(),
}))
vi.mock('../../services/api/events', () => ({ getUpcomingEvents: vi.fn() }))
vi.mock('../../services/api/moments', () => ({ getPublishedMoments: vi.fn() }))
vi.mock('../../services/api/news', () => ({ getPublishedNews: vi.fn() }))

const artist = {
  id: 'artist-1',
  name: 'Léo Disco',
  bio: 'Léo Disco est un artiste émergent de la scène électro-funk.',
  spotify_url: null,
  instagram_url: null,
  picture_url: null,
  is_former: false,
}

function release(index: number, extra: Partial<Release> = {}): Release {
  return {
    id: `release-${index}`,
    title: `Sortie ${index}`,
    artist_id: 'artist-1',
    release_type: 'ALBUM',
    release_date: `2026-0${(index % 9) + 1}-01`,
    cover_url: null,
    ...extra,
  }
}

const featured = release(0, {
  title: 'Écho Urbain',
  cover_url: 'https://example.com/echo.jpg',
  spotify_url: 'https://open.spotify.com/album/echo',
})

const event = {
  id: 'event-1',
  title: 'Magnify Live',
  description: 'Soirée live.',
  event_type: 'CONCERT' as const,
  event_date: '2027-10-15T20:00:00',
  artist_id: 'artist-1',
  venue_name: 'Le Zénith',
  city: 'Paris',
  ticket_url: null,
  cover_image_url: null,
  is_published: true,
}

const news = {
  id: 'news-1',
  title: 'Nouvelle vidéo lyrics disponible',
  content: 'Le clip est en ligne.',
  cover_image_url: null,
  link_url: null,
  is_published: true,
  published_at: '2026-12-01T10:00:00',
  created_at: '2026-12-01T10:00:00',
}

function moment(guest: string, extra: Partial<Moment> = {}): Moment {
  return {
    id: guest,
    guest_name: guest,
    youtube_url: `https://youtu.be/${guest}`,
    youtube_video_id: guest,
    thumbnail_url: `https://i.ytimg.com/vi/${guest}/hqdefault.jpg`,
    title: null,
    description: null,
    recorded_on: null,
    is_published: true,
    published_at: '2026-12-10T10:00:00Z',
    created_at: '2026-12-10T10:00:00Z',
    ...extra,
  }
}

beforeEach(() => {
  vi.mocked(getPublishedMoments).mockResolvedValue([])
  vi.mocked(getArtists).mockResolvedValue([artist])
  vi.mocked(getFeaturedRelease).mockResolvedValue(featured)
  vi.mocked(getReleases).mockResolvedValue(Array.from({ length: 10 }, (_, i) => release(i + 1)))
  vi.mocked(getUpcomingEvents).mockResolvedValue([event])
  vi.mocked(getPublishedNews).mockResolvedValue([news])
})

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )
}

function section(name: RegExp) {
  return screen.getByRole('region', { name })
}

describe('Home', () => {
  it('affiche le hero de la maquette', () => {
    renderHome()

    expect(
      screen.getByRole('heading', { level: 1, name: /vibrez au rythme de nos artistes/i }),
    ).toBeInTheDocument()
  })

  it('met en avant la sortie à la une avec son artiste', async () => {
    renderHome()

    const block = section(/à la une/i)
    expect(await within(block).findByRole('heading', { name: 'Écho Urbain' })).toBeInTheDocument()
    expect(within(block).getByText(/nouvelle sortie/i)).toBeInTheDocument()
    expect(await within(block).findByText('Léo Disco')).toBeInTheDocument()
    expect(within(block).queryByText(/scène électro-funk/i)).not.toBeInTheDocument()
    expect(within(block).getByRole('img', { name: /écho urbain/i })).toBeInTheDocument()
    expect(within(block).getByRole('link', { name: /écouter/i })).toHaveAttribute(
      'href',
      'https://open.spotify.com/album/echo',
    )
  })

  it('ouvre la page de la sortie à la une et de son artiste', async () => {
    renderHome()

    const block = section(/à la une/i)
    expect(await within(block).findByRole('link', { name: 'Écho Urbain' })).toHaveAttribute(
      'href',
      '/releases/release-0',
    )
    expect(within(block).getByRole('link', { name: /voir la sortie/i })).toHaveAttribute(
      'href',
      '/releases/release-0',
    )
    expect(await within(block).findByRole('link', { name: 'Léo Disco' })).toHaveAttribute(
      'href',
      '/artists/artist-1',
    )
  })

  it('rend les sorties du catalogue cliquables', async () => {
    renderHome()

    const catalogue = section(/notre catalogue/i)
    expect(await within(catalogue).findByRole('link', { name: 'Sortie 1' })).toHaveAttribute(
      'href',
      '/releases/release-1',
    )
  })

  it('indique quand aucune sortie n’est à la une', async () => {
    vi.mocked(getFeaturedRelease).mockResolvedValue(null)
    renderHome()

    expect(
      await within(section(/à la une/i)).findByText(/aucune sortie à la une/i),
    ).toBeInTheDocument()
  })

  it('affiche les 8 dernières sorties du catalogue', async () => {
    renderHome()

    const catalogue = section(/notre catalogue/i)
    const cards = await within(catalogue).findAllByRole('article')
    expect(cards).toHaveLength(8)
    expect(within(catalogue).getByRole('link', { name: /tout le catalogue/i })).toHaveAttribute(
      'href',
      '/releases',
    )
  })

  it('signale une erreur de chargement du catalogue', async () => {
    vi.mocked(getReleases).mockRejectedValue(new Error('Serveur injoignable.'))
    renderHome()

    expect(
      await within(section(/notre catalogue/i)).findByRole('alert'),
    ).toHaveTextContent(/impossible de charger le catalogue/i)
  })

  it('indique un catalogue vide', async () => {
    vi.mocked(getReleases).mockResolvedValue([])
    renderHome()

    expect(
      await within(section(/notre catalogue/i)).findByText(/catalogue arrive bientôt/i),
    ).toBeInTheDocument()
  })

  it('liste les prochains concerts avec date et lieu', async () => {
    renderHome()

    const agenda = section(/concerts & événements/i)
    expect(await within(agenda).findByText(/le zénith/i)).toBeInTheDocument()
    expect(within(agenda).getByText('15.10.27')).toBeInTheDocument()
  })

  it('indique l’absence de concerts à venir', async () => {
    vi.mocked(getUpcomingEvents).mockResolvedValue([])
    renderHome()

    expect(
      await within(section(/concerts & événements/i)).findByText(/aucun concert annoncé/i),
    ).toBeInTheDocument()
  })

  it('affiche les actus du label', async () => {
    renderHome()

    const agenda = section(/concerts & événements/i)
    expect(within(agenda).getByRole('heading', { name: /actus du label/i })).toBeInTheDocument()
    expect(await within(agenda).findByText('Nouvelle vidéo lyrics disponible')).toBeInTheDocument()
  })

  it('rend une actu cliquable vers son lien, dans un nouvel onglet', async () => {
    vi.mocked(getPublishedNews).mockResolvedValue([
      { ...news, link_url: 'https://www.youtube.com/@magnifymusic' },
    ])
    renderHome()

    const link = await within(section(/concerts & événements/i)).findByRole('link', {
      name: /nouvelle vidéo lyrics disponible/i,
    })
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/@magnifymusic')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
  })

  it('n’affiche pas de lien pour une actu sans lien', async () => {
    renderHome()

    const agenda = section(/concerts & événements/i)
    await within(agenda).findByText('Nouvelle vidéo lyrics disponible')
    expect(
      within(agenda).queryByRole('link', { name: /nouvelle vidéo lyrics disponible/i }),
    ).not.toBeInTheDocument()
  })

  it('indique l’absence d’actualités', async () => {
    vi.mocked(getPublishedNews).mockResolvedValue([])
    renderHome()

    expect(
      await within(section(/concerts & événements/i)).findByText(/pas encore d’actualité/i),
    ).toBeInTheDocument()
  })

  it('montre un état de chargement avant les données', () => {
    vi.mocked(getReleases).mockReturnValue(new Promise(() => {}))
    renderHome()

    expect(within(section(/notre catalogue/i)).getByRole('status')).toHaveTextContent(
      /chargement/i,
    )
  })

  it('affiche le dernier Magnify Moment publié, entre la une et le catalogue', async () => {
    // L'API place les passages sans date en dernier, même s'ils sont plus récents.
    vi.mocked(getPublishedMoments).mockResolvedValue([
      moment('Ancien', { recorded_on: '2026-12-01' }),
      moment('Nouveau', { title: 'Session live', published_at: '2027-01-03T18:00:00.123Z' }),
    ])
    renderHome()

    const block = await screen.findByRole('region', { name: /dernier magnify moment/i })
    expect(within(block).getByRole('heading', { name: 'Nouveau' })).toBeInTheDocument()
    expect(within(block).getByText('Session live')).toBeInTheDocument()
    expect(within(block).queryByText('Ancien')).not.toBeInTheDocument()

    const watch = within(block).getByRole('link', { name: /regarder la vidéo/i })
    expect(watch).toHaveAttribute('href', 'https://youtu.be/Nouveau')
    expect(watch).toHaveAttribute('target', '_blank')
    expect(within(block).getByRole('link', { name: /tous les passages/i })).toHaveAttribute(
      'href',
      '/magnify-moment',
    )

    const names = screen.getAllByRole('region').map((el) => el.getAttribute('aria-labelledby'))
    expect(names.slice(1, 4)).toEqual([
      'featured-heading',
      'latest-moment-heading',
      'catalogue-heading',
    ])
  })

  it.each([
    ['aucun passage n’est publié', () => Promise.resolve([])],
    ['les passages ne se chargent pas', () => Promise.reject(new Error('Serveur injoignable.'))],
  ])('masque le bloc Magnify Moment quand %s', async (_, loader) => {
    vi.mocked(getPublishedMoments).mockImplementation(loader)
    renderHome()

    await within(section(/à la une/i)).findByRole('heading', { name: 'Écho Urbain' })
    expect(screen.queryByText(/dernier magnify moment/i)).not.toBeInTheDocument()
  })
})
