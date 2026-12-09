import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '../../../services/api/client'
import { artistsApi } from '../../../services/api/admin'
import { renderAt } from '../../../test/auth'
import ArtistFormPage from './ArtistFormPage'
import ArtistListPage from './ArtistListPage'

vi.mock('../../../services/api/admin', () => ({
  artistsApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

const echo = {
  id: 'a1',
  name: 'Echo Urbain',
  bio: 'Rap de Vitry.',
  spotify_url: null,
  instagram_url: 'https://instagram.com/echo',
  picture_url: null,
  is_former: false,
}

beforeEach(() => vi.resetAllMocks())

describe('liste des artistes', () => {
  it('affiche les artistes', async () => {
    vi.mocked(artistsApi.list).mockResolvedValue([echo])

    renderAt(<ArtistListPage />)

    expect(await screen.findByRole('link', { name: 'Echo Urbain' })).toHaveAttribute(
      'href',
      '/admin/artists/a1',
    )
  })

  it('supprime un artiste après confirmation', async () => {
    vi.mocked(artistsApi.list).mockResolvedValue([echo])
    vi.mocked(artistsApi.remove).mockResolvedValue(undefined)
    renderAt(<ArtistListPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(artistsApi.remove).toHaveBeenCalledWith('a1')
    await waitFor(() => expect(screen.queryByText('Echo Urbain')).not.toBeInTheDocument())
  })

  it('explique pourquoi un artiste ne peut pas être supprimé', async () => {
    vi.mocked(artistsApi.list).mockResolvedValue([echo])
    vi.mocked(artistsApi.remove).mockRejectedValue(
      new ApiError(409, 'Impossible de supprimer un artiste associé à des données existantes.'),
    )
    renderAt(<ArtistListPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de supprimer')
    expect(screen.getByText('Echo Urbain')).toBeInTheDocument()
  })

  it('signale les anciens artistes', async () => {
    vi.mocked(artistsApi.list).mockResolvedValue([echo, { ...echo, id: 'a2', name: 'Roxy', is_former: true }])

    renderAt(<ArtistListPage />)

    const formerRow = (await screen.findByRole('link', { name: 'Roxy' })).closest('tr')!
    expect(formerRow).toHaveTextContent('Ancien artiste')
    const currentRow = screen.getByRole('link', { name: 'Echo Urbain' }).closest('tr')!
    expect(currentRow).not.toHaveTextContent('Ancien artiste')
  })

  it('affiche une erreur si la liste ne se charge pas', async () => {
    vi.mocked(artistsApi.list).mockRejectedValue(new ApiError(0, 'Serveur injoignable.'))

    renderAt(<ArtistListPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Serveur injoignable.')
  })
})

describe('formulaire artiste', () => {
  const routes = {
    extraRoutes: [{ path: '/admin/artists', text: 'liste des artistes' }],
  }

  it('valide le nom et les liens', async () => {
    renderAt(<ArtistFormPage />, { path: '/admin/artists/new', ...routes })

    await userEvent.type(screen.getByLabelText('Lien Spotify'), 'pas-une-url')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’artiste' }))

    expect(screen.getByText('Le nom est obligatoire.')).toBeInTheDocument()
    expect(screen.getByText('Lien invalide (https://…).')).toBeInTheDocument()
    expect(artistsApi.create).not.toHaveBeenCalled()
  })

  it('crée un artiste puis revient à la liste', async () => {
    vi.mocked(artistsApi.create).mockResolvedValue(echo)
    renderAt(<ArtistFormPage />, { path: '/admin/artists/new', ...routes })

    await userEvent.type(screen.getByLabelText('Nom'), 'Echo Urbain')
    await userEvent.type(screen.getByLabelText('Instagram'), 'https://instagram.com/echo')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’artiste' }))

    expect(artistsApi.create).toHaveBeenCalledWith({
      name: 'Echo Urbain',
      bio: null,
      spotify_url: null,
      instagram_url: 'https://instagram.com/echo',
      picture_url: null,
      is_former: false,
    })
    expect(await screen.findByText('liste des artistes')).toBeInTheDocument()
  })

  it('marque un artiste existant comme ancien artiste', async () => {
    vi.mocked(artistsApi.get).mockResolvedValue(echo)
    vi.mocked(artistsApi.update).mockResolvedValue({ ...echo, is_former: true })
    renderAt(<ArtistFormPage />, { path: '/admin/artists/:id', url: '/admin/artists/a1', ...routes })

    const checkbox = await screen.findByRole('checkbox', { name: /ancien artiste/i })
    expect(checkbox).not.toBeChecked()
    await userEvent.click(checkbox)
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(artistsApi.update).toHaveBeenCalledWith('a1', expect.objectContaining({ is_former: true }))
  })

  it('affiche le statut ancien artiste au chargement', async () => {
    vi.mocked(artistsApi.get).mockResolvedValue({ ...echo, is_former: true })
    renderAt(<ArtistFormPage />, { path: '/admin/artists/:id', url: '/admin/artists/a1', ...routes })

    expect(await screen.findByRole('checkbox', { name: /ancien artiste/i })).toBeChecked()
  })

  it('modifie un artiste existant', async () => {
    vi.mocked(artistsApi.get).mockResolvedValue(echo)
    vi.mocked(artistsApi.update).mockResolvedValue({ ...echo, name: 'Echo' })
    renderAt(<ArtistFormPage />, { path: '/admin/artists/:id', url: '/admin/artists/a1', ...routes })

    const name = await screen.findByLabelText('Nom')
    expect(name).toHaveValue('Echo Urbain')
    await userEvent.clear(name)
    await userEvent.type(name, 'Echo')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(artistsApi.update).toHaveBeenCalledWith(
      'a1',
      expect.objectContaining({ name: 'Echo', bio: 'Rap de Vitry.' }),
    )
    expect(await screen.findByText('liste des artistes')).toBeInTheDocument()
  })
})
