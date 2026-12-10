import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { momentsApi, pagesApi } from '../../../services/api/admin'
import { MOMENTS_DEFAULT_BODY } from '../../../config/moments'
import { renderAt } from '../../../test/auth'
import MomentFormPage from './MomentFormPage'
import MomentListPage from './MomentListPage'
import MomentsPresentationPage from './MomentsPresentationPage'

vi.mock('../../../services/api/admin', () => ({
  momentsApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
  },
  pagesApi: { get: vi.fn(), save: vi.fn() },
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
  is_published: false,
  published_at: null,
  created_at: '2026-06-01T10:00:00Z',
}

beforeEach(() => vi.resetAllMocks())

describe('Magnify Moments (back-office)', () => {
  it('publie un passage', async () => {
    vi.mocked(momentsApi.list).mockResolvedValue([moment])
    vi.mocked(momentsApi.publish).mockResolvedValue({ ...moment, is_published: true })
    renderAt(<MomentListPage />)

    const row = (await screen.findByText('Jane Doe')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: 'Publier' }))

    expect(momentsApi.publish).toHaveBeenCalledWith('m1')
    expect(within(row).getByText('Publié')).toBeInTheDocument()
  })

  it('valide puis crée un passage', async () => {
    vi.mocked(momentsApi.create).mockResolvedValue(moment)
    renderAt(<MomentFormPage />, {
      path: '/admin/moments/new',
      extraRoutes: [{ path: '/admin/moments', text: 'liste des passages' }],
    })

    await userEvent.type(screen.getByLabelText('Lien YouTube'), 'https://vimeo.com/1')
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter le passage' }))
    expect(screen.getByText('Le nom de l’artiste est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('Ce n’est pas un lien YouTube.')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Artiste invité'), 'Jane Doe')
    await userEvent.clear(screen.getByLabelText('Lien YouTube'))
    await userEvent.type(screen.getByLabelText('Lien YouTube'), 'https://youtu.be/dQw4w9WgXcQ')
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter le passage' }))

    expect(momentsApi.create).toHaveBeenCalledWith({
      guest_name: 'Jane Doe',
      youtube_url: 'https://youtu.be/dQw4w9WgXcQ',
      title: null,
      description: null,
      recorded_on: null,
    })
    expect(await screen.findByText('liste des passages')).toBeInTheDocument()
  })

  it('enregistre la présentation du projet', async () => {
    vi.mocked(pagesApi.get).mockResolvedValue(null)
    vi.mocked(pagesApi.save).mockResolvedValue({
      slug: 'magnify-moment',
      title: 'Magnify Moment',
      body: 'Notre projet.',
      updated_at: '2026-12-10T10:00:00Z',
    })
    renderAt(<MomentsPresentationPage />)

    const textarea = await screen.findByLabelText('Texte de présentation')
    expect(textarea).toHaveValue(MOMENTS_DEFAULT_BODY)
    await userEvent.clear(textarea)
    await userEvent.type(textarea, 'Notre projet.')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(pagesApi.save).toHaveBeenCalledWith('magnify-moment', {
      title: 'Magnify Moment',
      body: 'Notre projet.',
    })
    expect(await screen.findByText('Présentation enregistrée.')).toBeInTheDocument()
  })
})
