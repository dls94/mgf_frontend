import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { artistsApi, eventsApi } from '../../../services/api/admin'
import { renderAt } from '../../../test/auth'
import type { Event } from '../../../types/event'
import { fromDateTimeLocal } from '../../format'
import EventFormPage from './EventFormPage'
import EventListPage from './EventListPage'

vi.mock('../../../services/api/admin', () => ({
  artistsApi: { list: vi.fn() },
  eventsApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
  },
}))

const concert: Event = {
  id: 'e1',
  title: 'Magnify Live',
  description: 'Soirée du label.',
  event_type: 'CONCERT',
  event_date: '2999-03-14T19:30:00Z',
  artist_id: null,
  venue_name: 'La Cigale',
  city: 'Paris',
  ticket_url: null,
  cover_image_url: null,
  is_published: false,
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(artistsApi.list).mockResolvedValue([])
})

describe('liste des événements', () => {
  it('publie puis dépublie un événement', async () => {
    vi.mocked(eventsApi.list).mockResolvedValue([concert])
    vi.mocked(eventsApi.publish).mockResolvedValue({ ...concert, is_published: true })
    vi.mocked(eventsApi.unpublish).mockResolvedValue(concert)
    renderAt(<EventListPage />)

    const row = (await screen.findByText('Magnify Live')).closest('tr')!
    expect(within(row).getByText('La Cigale, Paris')).toBeInTheDocument()

    await userEvent.click(within(row).getByRole('button', { name: 'Publier' }))
    expect(within(row).getByText('Publié')).toBeInTheDocument()

    await userEvent.click(within(row).getByRole('button', { name: 'Dépublier' }))
    expect(within(row).getByText('Brouillon')).toBeInTheDocument()
  })

  it('sépare les événements à venir et passés', async () => {
    vi.mocked(eventsApi.list).mockResolvedValue([
      concert,
      { ...concert, id: 'e2', title: 'Vieux concert', event_date: '2001-01-01T20:00:00Z' },
    ])

    renderAt(<EventListPage />)

    const upcoming = await screen.findByRole('region', { name: 'À venir' })
    const past = screen.getByRole('region', { name: 'Passés' })
    expect(within(upcoming).getByText('Magnify Live')).toBeInTheDocument()
    expect(within(past).getByText('Vieux concert')).toBeInTheDocument()
  })
})

describe('formulaire événement', () => {
  const routes = { extraRoutes: [{ path: '/admin/events', text: 'liste des événements' }] }

  it('valide les champs obligatoires', async () => {
    renderAt(<EventFormPage />, { path: '/admin/events/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Billetterie (URL)'), 'billets')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’événement' }))

    expect(screen.getByText('Le titre est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('La description est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('La date est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('Lien invalide (https://…).')).toBeInTheDocument()
    expect(eventsApi.create).not.toHaveBeenCalled()
  })

  it('crée un événement avec une date avec fuseau', async () => {
    vi.mocked(eventsApi.create).mockResolvedValue(concert)
    renderAt(<EventFormPage />, { path: '/admin/events/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Titre'), 'Magnify Live')
    await userEvent.type(screen.getByLabelText('Description'), 'Soirée du label.')
    await userEvent.type(screen.getByLabelText('Date et heure'), '2027-03-14T20:30')
    await userEvent.type(screen.getByLabelText('Salle'), 'La Cigale')
    await userEvent.type(screen.getByLabelText('Ville'), 'Paris')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’événement' }))

    expect(eventsApi.create).toHaveBeenCalledWith({
      title: 'Magnify Live',
      description: 'Soirée du label.',
      event_type: 'CONCERT',
      event_date: fromDateTimeLocal('2027-03-14T20:30'),
      artist_id: null,
      venue_name: 'La Cigale',
      city: 'Paris',
      ticket_url: null,
      cover_image_url: null,
    })
    expect(await screen.findByText('liste des événements')).toBeInTheDocument()
  })

  it('modifie un événement existant', async () => {
    vi.mocked(eventsApi.get).mockResolvedValue(concert)
    vi.mocked(eventsApi.update).mockResolvedValue(concert)
    renderAt(<EventFormPage />, { path: '/admin/events/:id', url: '/admin/events/e1', ...routes })

    expect(await screen.findByLabelText('Titre')).toHaveValue('Magnify Live')
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'FESTIVAL')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(eventsApi.update).toHaveBeenCalledWith(
      'e1',
      expect.objectContaining({ event_type: 'FESTIVAL', event_date: concert.event_date.replace('Z', '.000Z') }),
    )
  })
})
