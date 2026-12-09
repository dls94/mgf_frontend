import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import LoadState from './LoadState'

describe('LoadState', () => {
  it('annonce le chargement', () => {
    render(
      <LoadState loading error={null} isEmpty={false} emptyMessage="Rien" errorMessage="Oups">
        <p>Contenu</p>
      </LoadState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(/chargement/i)
    expect(screen.queryByText('Contenu')).not.toBeInTheDocument()
  })

  it('affiche une erreur avec un bouton pour réessayer', async () => {
    const onRetry = vi.fn()
    render(
      <LoadState
        loading={false}
        error="boom"
        isEmpty={false}
        emptyMessage="Rien"
        errorMessage="Impossible de charger le catalogue."
        onRetry={onRetry}
      >
        <p>Contenu</p>
      </LoadState>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Impossible de charger le catalogue.')
    await userEvent.click(screen.getByRole('button', { name: /réessayer/i }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('affiche le message vide quand il n’y a rien', () => {
    render(
      <LoadState loading={false} error={null} isEmpty emptyMessage="Aucun concert." errorMessage="Oups">
        <p>Contenu</p>
      </LoadState>,
    )

    expect(screen.getByText('Aucun concert.')).toBeInTheDocument()
    expect(screen.queryByText('Contenu')).not.toBeInTheDocument()
  })

  it('affiche le contenu une fois chargé', () => {
    render(
      <LoadState loading={false} error={null} isEmpty={false} emptyMessage="Rien" errorMessage="Oups">
        <p>Contenu</p>
      </LoadState>,
    )

    expect(screen.getByText('Contenu')).toBeInTheDocument()
  })
})
