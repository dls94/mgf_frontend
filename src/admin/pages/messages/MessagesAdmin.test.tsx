import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { messagesApi } from '../../../services/api/admin'
import { renderAt } from '../../../test/auth'
import MessageDetailPage from './MessageDetailPage'
import MessageListPage from './MessageListPage'

vi.mock('../../../services/api/admin', () => ({
  messagesApi: { list: vi.fn(), get: vi.fn(), markAsRead: vi.fn(), remove: vi.fn() },
}))

const unread = {
  id: 'm1',
  name: 'Alice',
  email: 'alice@example.com',
  subject: 'Booking',
  message: 'Bonjour, nous aimerions programmer Echo Urbain.',
  is_read: false,
  created_at: '2026-12-08T10:00:00Z',
}

beforeEach(() => vi.resetAllMocks())

describe('messages de contact', () => {
  it('met en avant les messages non lus', async () => {
    vi.mocked(messagesApi.list).mockResolvedValue([
      unread,
      { ...unread, id: 'm2', name: 'Bob', is_read: true },
    ])

    renderAt(<MessageListPage />)

    const row = (await screen.findByText('Alice')).closest('tr')!
    expect(within(row).getByText('Non lu')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /messages/i })).toHaveTextContent('1 non lu')
  })

  it('ouvre un message, le marque comme lu et propose de répondre par email', async () => {
    vi.mocked(messagesApi.get).mockResolvedValue(unread)
    vi.mocked(messagesApi.markAsRead).mockResolvedValue({ ...unread, is_read: true })

    renderAt(<MessageDetailPage />, { path: '/admin/messages/:id', url: '/admin/messages/m1' })

    expect(await screen.findByText(unread.message)).toBeInTheDocument()
    expect(messagesApi.markAsRead).toHaveBeenCalledWith('m1')
    expect(screen.getByRole('link', { name: /répondre/i })).toHaveAttribute(
      'href',
      'mailto:alice@example.com?subject=Re%3A%20Booking',
    )
  })

  it('supprime un message après confirmation', async () => {
    vi.mocked(messagesApi.get).mockResolvedValue({ ...unread, is_read: true })
    vi.mocked(messagesApi.remove).mockResolvedValue(undefined)
    renderAt(<MessageDetailPage />, {
      path: '/admin/messages/:id',
      url: '/admin/messages/m1',
      extraRoutes: [{ path: '/admin/messages', text: 'boîte de réception' }],
    })

    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(messagesApi.remove).toHaveBeenCalledWith('m1')
    expect(await screen.findByText('boîte de réception')).toBeInTheDocument()
  })
})
