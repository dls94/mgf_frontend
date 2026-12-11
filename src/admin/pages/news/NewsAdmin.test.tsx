import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { newsApi } from '../../../services/api/admin'
import { renderAt } from '../../../test/auth'
import NewsFormPage from './NewsFormPage'
import NewsListPage from './NewsListPage'

vi.mock('../../../services/api/admin', () => ({
  newsApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
  },
}))

const news = {
  id: 'n1',
  title: 'Nouvel album',
  content: 'Il arrive.',
  cover_image_url: null,
  link_url: null,
  is_published: false,
  published_at: null,
  created_at: '2026-12-01T10:00:00Z',
}

beforeEach(() => vi.resetAllMocks())

describe('actualités', () => {
  it('publie une actualité', async () => {
    vi.mocked(newsApi.list).mockResolvedValue([news])
    vi.mocked(newsApi.publish).mockResolvedValue({
      ...news,
      is_published: true,
      published_at: '2026-12-09T10:00:00Z',
    })
    renderAt(<NewsListPage />)

    const row = (await screen.findByText('Nouvel album')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: 'Publier' }))

    expect(newsApi.publish).toHaveBeenCalledWith('n1')
    expect(within(row).getByText('Publié')).toBeInTheDocument()
  })

  it('valide puis crée une actualité', async () => {
    vi.mocked(newsApi.create).mockResolvedValue(news)
    renderAt(<NewsFormPage />, {
      path: '/admin/news/new',
      extraRoutes: [{ path: '/admin/news', text: 'liste des actus' }],
    })

    await userEvent.click(screen.getByRole('button', { name: 'Créer l’actualité' }))
    expect(screen.getByText('Le titre est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('Le texte est obligatoire.')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Titre'), 'Nouvel album')
    await userEvent.type(screen.getByLabelText('Texte'), 'Il arrive.')
    await userEvent.type(screen.getByLabelText('Lien (URL)'), 'youtube')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’actualité' }))
    expect(screen.getByText('Lien invalide (https://…).')).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('Lien (URL)'))
    await userEvent.type(screen.getByLabelText('Lien (URL)'), 'https://www.youtube.com/@magnify')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’actualité' }))

    expect(newsApi.create).toHaveBeenCalledWith({
      title: 'Nouvel album',
      content: 'Il arrive.',
      cover_image_url: null,
      link_url: 'https://www.youtube.com/@magnify',
    })
    expect(await screen.findByText('liste des actus')).toBeInTheDocument()
  })
})
