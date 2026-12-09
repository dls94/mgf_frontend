import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '../../services/api/client'
import { sendContactMessage } from '../../services/api/contact'
import Contact from './Contact'

vi.mock('../../services/api/contact', () => ({ sendContactMessage: vi.fn() }))

beforeEach(() => {
  vi.mocked(sendContactMessage).mockReset()
})

async function fillForm(user = userEvent.setup()) {
  await user.type(screen.getByLabelText(/^nom/i), 'Léa Martin')
  await user.type(screen.getByLabelText(/e-mail/i), 'lea@example.com')
  await user.type(screen.getByLabelText(/objet/i), 'Booking')
  await user.type(screen.getByLabelText(/^message/i), 'Bonjour, une date en mars ?')
  return user
}

describe('Contact', () => {
  it('affiche le titre et le formulaire', () => {
    render(<Contact />)

    expect(screen.getByRole('heading', { level: 1, name: /contact/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /envoyer/i })).toBeInTheDocument()
  })

  it('cache le pot de miel aux visiteurs', () => {
    render(<Contact />)

    const honeypot = document.querySelector<HTMLInputElement>('input[name="website"]')
    expect(honeypot).toBeInTheDocument()
    expect(honeypot).toHaveAttribute('tabindex', '-1')
    expect(honeypot).toHaveAttribute('autocomplete', 'off')
    expect(honeypot?.closest('[aria-hidden="true"]')).toBeInTheDocument()
  })

  it('envoie le message et remercie le visiteur', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue(undefined)
    render(<Contact />)

    const user = await fillForm()
    await user.click(screen.getByRole('button', { name: /envoyer/i }))

    expect(sendContactMessage).toHaveBeenCalledWith({
      name: 'Léa Martin',
      email: 'lea@example.com',
      subject: 'Booking',
      message: 'Bonjour, une date en mars ?',
      website: '',
    })
    expect(await screen.findByRole('status')).toHaveTextContent(/merci/i)
  })

  it('envoie un objet vide comme null', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue(undefined)
    render(<Contact />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^nom/i), 'Léa')
    await user.type(screen.getByLabelText(/e-mail/i), 'lea@example.com')
    await user.type(screen.getByLabelText(/^message/i), 'Salut')
    await user.click(screen.getByRole('button', { name: /envoyer/i }))

    expect(sendContactMessage).toHaveBeenCalledWith(expect.objectContaining({ subject: null }))
  })

  it('bloque l’envoi si un champ obligatoire manque', async () => {
    render(<Contact />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^nom/i), 'Léa')
    await user.click(screen.getByRole('button', { name: /envoyer/i }))

    expect(sendContactMessage).not.toHaveBeenCalled()
    expect(screen.getByText(/indiquez votre e-mail/i)).toBeInTheDocument()
    expect(screen.getByText(/écrivez votre message/i)).toBeInTheDocument()
  })

  it('refuse une adresse e-mail mal formée', async () => {
    render(<Contact />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^nom/i), 'Léa')
    await user.type(screen.getByLabelText(/e-mail/i), 'lea@')
    await user.type(screen.getByLabelText(/^message/i), 'Salut')
    await user.click(screen.getByRole('button', { name: /envoyer/i }))

    expect(sendContactMessage).not.toHaveBeenCalled()
    expect(screen.getByText(/adresse e-mail valide/i)).toBeInTheDocument()
  })

  it('affiche l’erreur de l’API et garde la saisie', async () => {
    vi.mocked(sendContactMessage).mockRejectedValue(
      new ApiError(0, 'Serveur injoignable. Vérifiez que l’API est démarrée.'),
    )
    render(<Contact />)

    const user = await fillForm()
    await user.click(screen.getByRole('button', { name: /envoyer/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être envoyé/i)
    expect(screen.getByLabelText(/^message/i)).toHaveValue('Bonjour, une date en mars ?')
  })
})
