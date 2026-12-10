import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { artistsApi, usersApi } from '../../../services/api/admin'
import { ApiError } from '../../../services/api/client'
import { renderAt, signIn } from '../../../test/auth'
import UserFormPage from './UserFormPage'
import UserListPage from './UserListPage'

vi.mock('../../../services/api/admin', () => ({
  artistsApi: { list: vi.fn() },
  usersApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}))

const admin = { id: 'admin-1', email: 'admin@magnify.music', role: 'ADMIN' as const, artist_id: null, is_active: true, is_owner: false }
const artistUser = { id: 'u2', email: 'echo@magnify.music', role: 'ARTIST' as const, artist_id: 'a1', is_active: true, is_owner: false }
const owner = { id: 'owner-1', email: 'dls@magnifymusic.fr', role: 'ADMIN' as const, artist_id: null, is_active: true, is_owner: true }
const otherAdmin = { id: 'admin-2', email: 'autre@magnify.music', role: 'ADMIN' as const, artist_id: null, is_active: true, is_owner: false }
const routes = { extraRoutes: [{ path: '/admin/users', text: 'liste des utilisateurs' }] }

beforeEach(() => {
  vi.resetAllMocks()
  signIn('ADMIN', 'admin-1')
  vi.mocked(artistsApi.list).mockResolvedValue([
    { id: 'a1', name: 'Echo Urbain', bio: null, spotify_url: null, instagram_url: null, picture_url: null, is_former: false },
  ])
})

afterEach(() => localStorage.clear())

describe('liste des utilisateurs', () => {
  it('affiche rôle, artiste lié et état', async () => {
    vi.mocked(usersApi.list).mockResolvedValue([admin, { ...artistUser, is_active: false }])

    renderAt(<UserListPage />)

    const row = (await screen.findByText('echo@magnify.music')).closest('tr')!
    expect(within(row).getByText('Artiste')).toBeInTheDocument()
    expect(within(row).getByText('Echo Urbain')).toBeInTheDocument()
    expect(within(row).getByText('Désactivé')).toBeInTheDocument()
  })

  it('empêche de supprimer son propre compte', async () => {
    vi.mocked(usersApi.list).mockResolvedValue([admin, artistUser])

    renderAt(<UserListPage />)

    const ownRow = (await screen.findByText('admin@magnify.music')).closest('tr')!
    expect(within(ownRow).getByRole('button', { name: 'Supprimer' })).toBeDisabled()
    const otherRow = screen.getByText('echo@magnify.music').closest('tr')!
    expect(within(otherRow).getByRole('button', { name: 'Supprimer' })).toBeEnabled()
  })

  it('signale le propriétaire et réserve la suppression d’un admin au propriétaire', async () => {
    vi.mocked(usersApi.list).mockResolvedValue([owner, admin, otherAdmin, artistUser])

    renderAt(<UserListPage />)

    const ownerRow = (await screen.findByText('dls@magnifymusic.fr')).closest('tr')!
    expect(within(ownerRow).getByText('Propriétaire')).toBeInTheDocument()
    expect(within(ownerRow).getByRole('button', { name: 'Supprimer' })).toBeDisabled()
    const adminRow = screen.getByText('autre@magnify.music').closest('tr')!
    expect(within(adminRow).getByRole('button', { name: 'Supprimer' })).toBeDisabled()
    const artistRow = screen.getByText('echo@magnify.music').closest('tr')!
    expect(within(artistRow).getByRole('button', { name: 'Supprimer' })).toBeEnabled()
  })

  it('laisse le propriétaire supprimer un admin', async () => {
    signIn('ADMIN', 'owner-1')
    vi.mocked(usersApi.list).mockResolvedValue([owner, otherAdmin])

    renderAt(<UserListPage />)

    const adminRow = (await screen.findByText('autre@magnify.music')).closest('tr')!
    expect(within(adminRow).getByRole('button', { name: 'Supprimer' })).toBeEnabled()
  })
})

describe('formulaire utilisateur', () => {
  it('exige un artiste pour un compte artiste et un mot de passe solide', async () => {
    renderAt(<UserFormPage />, { path: '/admin/users/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Email'), 'echo@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'court')
    await userEvent.selectOptions(screen.getByLabelText('Rôle'), 'ARTIST')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’utilisateur' }))

    expect(screen.getByText('Choisissez l’artiste lié à ce compte.')).toBeInTheDocument()
    expect(screen.getByText('Au moins 8 caractères.')).toBeInTheDocument()
    expect(usersApi.create).not.toHaveBeenCalled()
  })

  it('crée un compte artiste', async () => {
    vi.mocked(usersApi.create).mockResolvedValue(artistUser)
    renderAt(<UserFormPage />, { path: '/admin/users/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Email'), 'echo@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse-solide')
    await userEvent.selectOptions(screen.getByLabelText('Rôle'), 'ARTIST')
    await userEvent.selectOptions(screen.getByLabelText('Artiste lié'), 'a1')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’utilisateur' }))

    expect(usersApi.create).toHaveBeenCalledWith({
      email: 'echo@magnify.music',
      password: 'motdepasse-solide',
      role: 'ARTIST',
      artist_id: 'a1',
    })
    expect(await screen.findByText('liste des utilisateurs')).toBeInTheDocument()
  })

  it('affiche l’erreur d’email déjà utilisé', async () => {
    vi.mocked(usersApi.create).mockRejectedValue(
      new ApiError(409, 'Un utilisateur avec cet email existe déjà.'),
    )
    renderAt(<UserFormPage />, { path: '/admin/users/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Email'), 'admin@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse-solide')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’utilisateur' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('existe déjà')
  })

  it('désactive un compte existant (sans mot de passe à saisir)', async () => {
    vi.mocked(usersApi.get).mockResolvedValue(artistUser)
    vi.mocked(usersApi.update).mockResolvedValue({ ...artistUser, is_active: false })
    renderAt(<UserFormPage />, { path: '/admin/users/:id', url: '/admin/users/u2', ...routes })

    expect(await screen.findByLabelText('Email')).toHaveValue('echo@magnify.music')
    expect(screen.queryByLabelText('Mot de passe')).not.toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Compte actif'))
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(usersApi.update).toHaveBeenCalledWith('u2', {
      email: 'echo@magnify.music',
      role: 'ARTIST',
      artist_id: 'a1',
      is_active: false,
    })
  })

  it('empêche de retirer ses propres droits d’administrateur', async () => {
    vi.mocked(usersApi.get).mockResolvedValue(admin)
    renderAt(<UserFormPage />, { path: '/admin/users/:id', url: '/admin/users/admin-1', ...routes })

    expect(await screen.findByLabelText('Rôle')).toBeDisabled()
    expect(screen.getByLabelText('Compte actif')).toBeDisabled()
  })

  it('crée un administrateur', async () => {
    vi.mocked(usersApi.create).mockResolvedValue(otherAdmin)
    renderAt(<UserFormPage />, { path: '/admin/users/new', ...routes })

    await userEvent.type(await screen.findByLabelText('Email'), 'autre@magnify.music')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse-solide')
    await userEvent.click(screen.getByRole('button', { name: 'Créer l’utilisateur' }))

    expect(usersApi.create).toHaveBeenCalledWith({
      email: 'autre@magnify.music',
      password: 'motdepasse-solide',
      role: 'ADMIN',
      artist_id: null,
    })
  })

  it('réserve au propriétaire le retrait des droits d’un admin', async () => {
    vi.mocked(usersApi.get).mockResolvedValue(otherAdmin)
    renderAt(<UserFormPage />, { path: '/admin/users/:id', url: '/admin/users/admin-2', ...routes })

    expect(await screen.findByLabelText('Rôle')).toBeDisabled()
    expect(screen.getByLabelText('Compte actif')).toBeDisabled()
    expect(screen.getByText('Seul le propriétaire peut retirer les droits d’un administrateur.')).toBeInTheDocument()
  })

  it('permet au propriétaire de retirer les droits d’un admin', async () => {
    localStorage.clear()
    signIn('ADMIN', 'owner-1', true)
    vi.mocked(usersApi.get).mockResolvedValue(otherAdmin)
    vi.mocked(usersApi.update).mockResolvedValue({ ...otherAdmin, is_active: false })
    renderAt(<UserFormPage />, { path: '/admin/users/:id', url: '/admin/users/admin-2', ...routes })

    await userEvent.click(await screen.findByLabelText('Compte actif'))
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(usersApi.update).toHaveBeenCalledWith('admin-2', expect.objectContaining({ is_active: false }))
  })

  it('protège le compte propriétaire', async () => {
    vi.mocked(usersApi.get).mockResolvedValue(owner)
    renderAt(<UserFormPage />, { path: '/admin/users/:id', url: '/admin/users/owner-1', ...routes })

    expect(await screen.findByLabelText('Email')).toBeDisabled()
    expect(screen.getByLabelText('Rôle')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    expect(screen.getByText('Seul le propriétaire peut modifier son compte.')).toBeInTheDocument()
  })
})
