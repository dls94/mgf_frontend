import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { messagesApi } from '../../services/api/admin'
import { renderAt, signIn } from '../../test/auth'
import DashboardPage from './DashboardPage'

vi.mock('../../services/api/admin', () => ({
  artistsApi: { list: vi.fn().mockResolvedValue([{ id: 'a1' }, { id: 'a2' }]) },
  releasesApi: {
    list: vi.fn().mockResolvedValue([
      { id: 'r1', title: 'Echo', is_published: true },
      { id: 'r2', title: 'Brouillon', is_published: false },
    ]),
    getFeatured: vi.fn().mockResolvedValue({ id: 'r1', title: 'Echo Urbain' }),
  },
  eventsApi: {
    list: vi.fn().mockResolvedValue([
      { id: 'e1', event_date: '2999-01-01T20:00:00Z', is_published: true },
      { id: 'e2', event_date: '2000-01-01T20:00:00Z', is_published: true },
    ]),
  },
  newsApi: { list: vi.fn().mockResolvedValue([{ id: 'n1', is_published: false }]) },
  messagesApi: {
    list: vi.fn().mockResolvedValue([
      { id: 'm1', name: 'Alice', subject: 'Booking', is_read: false, created_at: '2026-12-01T10:00:00Z' },
      { id: 'm2', name: 'Bob', subject: null, is_read: true, created_at: '2026-12-02T10:00:00Z' },
    ]),
  },
}))

afterEach(() => localStorage.clear())

describe('DashboardPage', () => {
  it('résume le contenu du site', async () => {
    signIn('ADMIN')
    renderAt(<DashboardPage />)

    const artists = await screen.findByRole('link', { name: /artistes/i })
    expect(within(artists).getByText('2')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /sorties/i })).toHaveTextContent('1 brouillon')
    expect(screen.getByRole('link', { name: /événements/i })).toHaveTextContent('1 à venir')
    expect(screen.getByRole('link', { name: /messages/i })).toHaveTextContent('1 non lu')
    expect(screen.getByText('Echo Urbain')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })

  it('n’affiche ni ne demande les messages pour un éditeur', async () => {
    vi.mocked(messagesApi.list).mockClear()
    signIn('EDITOR')
    renderAt(<DashboardPage />)

    expect(await screen.findByRole('link', { name: /sorties/i })).toBeInTheDocument()
    expect(screen.queryByText(/messages/i)).not.toBeInTheDocument()
    expect(messagesApi.list).not.toHaveBeenCalled()
  })
})
