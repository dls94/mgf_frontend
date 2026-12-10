import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { artistsApi, releasesApi } from '../../../services/api/admin'
import { ApiError } from '../../../services/api/client'
import { renderAt } from '../../../test/auth'
import type { Release } from '../../../types/release'
import ReleaseFormPage from './ReleaseFormPage'
import ReleaseListPage from './ReleaseListPage'

vi.mock('../../../services/api/admin', () => ({
  artistsApi: { list: vi.fn() },
  releasesApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    replaceTracks: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
    feature: vi.fn(),
    unfeature: vi.fn(),
  },
}))

const draft: Release = {
  id: 'r1',
  title: 'Echo Urbain',
  artist_id: 'a1',
  release_type: 'SINGLE',
  release_date: '2026-11-20',
  cover_url: 'https://example.com/cover.jpg',
  spotify_url: null,
  upc: null,
  is_published: false,
  is_featured: false,
  tracks: [{ track_number: 1, title: 'Intro', duration_seconds: 95, isrc: null }],
}

const published: Release = { ...draft, id: 'r2', title: 'Nuits Magnify', is_published: true }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(artistsApi.list).mockResolvedValue([
    { id: 'a1', name: 'Echo', bio: null, spotify_url: null, instagram_url: null, picture_url: null, is_former: false },
  ])
})

describe('liste des sorties', () => {
  it('affiche le statut et l’artiste de chaque sortie', async () => {
    vi.mocked(releasesApi.list).mockResolvedValue([draft, published])

    renderAt(<ReleaseListPage />)

    const draftRow = (await screen.findByText('Echo Urbain')).closest('tr')!
    expect(within(draftRow).getByText('Brouillon')).toBeInTheDocument()
    expect(within(draftRow).getByText('Echo')).toBeInTheDocument()
    const publishedRow = screen.getByText('Nuits Magnify').closest('tr')!
    expect(within(publishedRow).getByText('Publié')).toBeInTheDocument()
  })

  it('publie une sortie depuis la liste', async () => {
    vi.mocked(releasesApi.list).mockResolvedValue([draft])
    vi.mocked(releasesApi.publish).mockResolvedValue({ ...draft, is_published: true })
    renderAt(<ReleaseListPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Publier' }))

    expect(releasesApi.publish).toHaveBeenCalledWith('r1')
    const row = screen.getByText('Echo Urbain').closest('tr')!
    expect(within(row).getByText('Publié')).toBeInTheDocument()
  })

  it('met une sortie publiée à la une, et une seule', async () => {
    const other = { ...published, id: 'r3', title: 'Ancienne une', is_featured: true }
    vi.mocked(releasesApi.list).mockResolvedValue([published, other])
    vi.mocked(releasesApi.feature).mockResolvedValue({ ...published, is_featured: true })
    renderAt(<ReleaseListPage />)

    const row = (await screen.findByText('Nuits Magnify')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: 'Mettre à la une' }))

    expect(releasesApi.feature).toHaveBeenCalledWith('r2')
    expect(within(row).getByText('À la une')).toBeInTheDocument()
    const otherRow = screen.getByText('Ancienne une').closest('tr')!
    expect(within(otherRow).queryByText('À la une')).not.toBeInTheDocument()
  })

  it('ne propose pas la une pour un brouillon', async () => {
    vi.mocked(releasesApi.list).mockResolvedValue([draft])

    renderAt(<ReleaseListPage />)

    await screen.findByText('Echo Urbain')
    expect(screen.queryByRole('button', { name: 'Mettre à la une' })).not.toBeInTheDocument()
  })

  it('affiche le refus de publication de l’API', async () => {
    vi.mocked(releasesApi.list).mockResolvedValue([draft])
    vi.mocked(releasesApi.publish).mockRejectedValue(
      new ApiError(409, 'Impossible de publier la release : il manque la pochette ou au moins un morceau.'),
    )
    renderAt(<ReleaseListPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Publier' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('il manque la pochette')
  })
})

describe('formulaire sortie', () => {
  it('valide les champs obligatoires', async () => {
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/new' })

    await userEvent.click(await screen.findByRole('button', { name: 'Créer la sortie' }))

    expect(screen.getByText('Le titre est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('La date de sortie est obligatoire.')).toBeInTheDocument()
    expect(releasesApi.create).not.toHaveBeenCalled()
  })

  it('crée une sortie puis ouvre sa fiche pour ajouter les morceaux', async () => {
    vi.mocked(releasesApi.create).mockResolvedValue({ ...draft, tracks: [] })
    renderAt(<ReleaseFormPage />, {
      path: '/admin/releases/new',
      extraRoutes: [{ path: '/admin/releases/:id', text: 'fiche de la sortie' }],
    })

    await userEvent.type(await screen.findByLabelText('Titre'), 'Echo Urbain')
    await userEvent.selectOptions(screen.getByLabelText('Artiste'), 'a1')
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'EP')
    await userEvent.type(screen.getByLabelText('Date de sortie'), '2026-11-20')
    await userEvent.click(screen.getByRole('button', { name: 'Créer la sortie' }))

    expect(releasesApi.create).toHaveBeenCalledWith({
      title: 'Echo Urbain',
      artist_id: 'a1',
      release_type: 'EP',
      release_date: '2026-11-20',
      cover_url: null,
    })
    expect(await screen.findByText('fiche de la sortie')).toBeInTheDocument()
  })

  it('modifie la liste des morceaux', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue(draft)
    vi.mocked(releasesApi.replaceTracks).mockResolvedValue({
      ...draft,
      tracks: [
        { track_number: 1, title: 'Intro', duration_seconds: 95, isrc: null },
        { track_number: 2, title: 'Echo', duration_seconds: 205, isrc: 'FRXXX2600001' },
      ],
    })
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter un morceau' }))
    const row = screen.getAllByRole('row').at(-1)!
    await userEvent.type(within(row).getByLabelText('Titre du morceau 2'), 'Echo')
    await userEvent.type(within(row).getByLabelText('Durée du morceau 2'), '3:25')
    await userEvent.type(within(row).getByLabelText('ISRC du morceau 2'), 'FRXXX2600001')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les morceaux' }))

    expect(releasesApi.replaceTracks).toHaveBeenCalledWith('r1', [
      { title: 'Intro', duration_seconds: 95, isrc: null },
      { title: 'Echo', duration_seconds: 205, isrc: 'FRXXX2600001' },
    ])
    expect(await screen.findByRole('status')).toHaveTextContent('Morceaux enregistrés.')
  })

  it('refuse une durée de morceau invalide', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue(draft)
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    const duration = await screen.findByLabelText('Durée du morceau 1')
    await userEvent.clear(duration)
    await userEvent.type(duration, '3:99')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les morceaux' }))

    expect(screen.getByText('Durée invalide (ex. 3:25).')).toBeInTheDocument()
    expect(releasesApi.replaceTracks).not.toHaveBeenCalled()
  })

  it('publie la sortie depuis sa fiche', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue(draft)
    vi.mocked(releasesApi.publish).mockResolvedValue({ ...draft, is_published: true })
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    await userEvent.click(await screen.findByRole('button', { name: 'Publier' }))

    expect(releasesApi.publish).toHaveBeenCalledWith('r1')
    expect(await screen.findByRole('button', { name: 'Dépublier' })).toBeInTheDocument()
  })

  it('explique ce qu’il manque pour publier', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue({ ...draft, cover_url: null, tracks: [] })

    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    expect(await screen.findByRole('button', { name: 'Publier' })).toBeDisabled()
    expect(screen.getByText(/ajoutez une pochette et au moins un morceau/i)).toBeInTheDocument()
  })

  it('enregistre le smart link de la sortie', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue(draft)
    vi.mocked(releasesApi.update).mockResolvedValue({
      ...draft,
      smart_link_url: 'https://ampl.ink/paolaadams/release/tvm',
    })
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    await userEvent.type(
      await screen.findByLabelText(/smart link/i),
      'https://ampl.ink/paolaadams/release/tvm',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(releasesApi.update).toHaveBeenCalledWith(
      'r1',
      expect.objectContaining({ smart_link_url: 'https://ampl.ink/paolaadams/release/tvm' }),
    )
  })

  it('refuse un smart link invalide', async () => {
    vi.mocked(releasesApi.get).mockResolvedValue(draft)
    renderAt(<ReleaseFormPage />, { path: '/admin/releases/:id', url: '/admin/releases/r1' })

    await userEvent.type(await screen.findByLabelText(/smart link/i), 'ampl.ink')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(releasesApi.update).not.toHaveBeenCalled()
  })
})

