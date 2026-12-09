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
})
