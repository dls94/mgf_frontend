import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { changePassword } from '../../services/api/auth'
import { ApiError } from '../../services/api/client'
import { renderAt, signIn } from '../../test/auth'
import AccountPage from './AccountPage'

vi.mock('../../services/api/auth', () => ({ changePassword: vi.fn(), login: vi.fn() }))

beforeEach(() => {
  vi.resetAllMocks()
  signIn('ADMIN')
})

afterEach(() => localStorage.clear())

async function fill(current: string, next: string, confirm = next) {
  renderAt(<AccountPage />)
  await userEvent.type(screen.getByLabelText('Mot de passe actuel'), current)
  await userEvent.type(screen.getByLabelText('Nouveau mot de passe'), next)
  await userEvent.type(screen.getByLabelText('Confirmer le nouveau mot de passe'), confirm)
  await userEvent.click(screen.getByRole('button', { name: 'Changer le mot de passe' }))
}

describe('Mon compte', () => {
  it('change le mot de passe', async () => {
    vi.mocked(changePassword).mockResolvedValue(undefined)

    await fill('ancien-mdp', 'nouveau-mdp')

    expect(changePassword).toHaveBeenCalledWith('ancien-mdp', 'nouveau-mdp')
    expect(await screen.findByRole('status')).toHaveTextContent('a été modifié')
    expect(screen.getByLabelText('Mot de passe actuel')).toHaveValue('')
  })

  it('vérifie la confirmation et la longueur avant d’envoyer', async () => {
    await fill('ancien-mdp', 'court', 'autre')

    expect(screen.getByText('Au moins 8 caractères.', { selector: '.admin-field__error' })).toBeInTheDocument()
    expect(screen.getByText('Les deux mots de passe ne correspondent pas.')).toBeInTheDocument()
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('affiche l’erreur de l’API si le mot de passe actuel est faux', async () => {
    vi.mocked(changePassword).mockRejectedValue(new ApiError(400, 'Le mot de passe actuel est incorrect.'))

    await fill('faux-mdp', 'nouveau-mdp')

    expect(await screen.findByRole('alert')).toHaveTextContent('actuel est incorrect')
  })
})
