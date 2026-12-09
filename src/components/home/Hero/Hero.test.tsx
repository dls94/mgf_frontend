import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import Hero from './Hero'

function renderHero() {
  return render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  )
}

describe('Hero', () => {
  it('affiche l’accroche de la maquette', () => {
    renderHero()

    expect(
      screen.getByRole('heading', { name: /vibrez au rythme de nos artistes/i, level: 1 }),
    ).toBeInTheDocument()
  })

  it('présente le label', () => {
    renderHero()

    expect(screen.getByText(/musique indépendante/i)).toBeInTheDocument()
  })

  it('propose d’explorer les artistes', () => {
    renderHero()

    expect(screen.getByRole('link', { name: /explorer les artistes/i })).toHaveAttribute(
      'href',
      '/artists',
    )
  })
})
