import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import Legal from './Legal'

describe('Legal', () => {
  it('affiche les mentions légales avec l’éditeur et l’hébergeur', () => {
    render(
      <MemoryRouter>
        <Legal />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: /mentions légales/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /éditeur/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /hébergement/i })).toBeInTheDocument()
    expect(screen.getByText(/OVH/)).toBeInTheDocument()
  })

  it('indique le SIRET et le directeur de la publication', () => {
    render(
      <MemoryRouter>
        <Legal />
      </MemoryRouter>,
    )

    expect(screen.getByText(/SIRET : 910 766 955 00017/)).toBeInTheDocument()
    expect(
      screen.getByText(/directeur de la publication : David Nelson Domingos/i),
    ).toBeInTheDocument()
  })
})
