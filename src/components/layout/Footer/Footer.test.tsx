import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import Footer from './Footer'

function renderFooter(socials: Parameters<typeof Footer>[0]['socials'] = []) {
  return render(
    <MemoryRouter>
      <Footer socials={socials} />
    </MemoryRouter>,
  )
}

describe('Footer', () => {
  it('affiche le logo et la signature du label', () => {
    renderFooter()

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('img', { name: 'Magnify Music' })).toBeInTheDocument()
    expect(within(footer).getByText(/music label/i)).toBeInTheDocument()
  })

  it('propose les liens rapides', () => {
    renderFooter()

    const links = screen.getByRole('navigation', { name: /liens rapides/i })
    expect(within(links).getByRole('link', { name: /mentions légales/i })).toHaveAttribute(
      'href',
      '/mentions-legales',
    )
    expect(within(links).getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact')
  })

  it('affiche le copyright de l’année en cours', () => {
    renderFooter()

    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()} Magnify Music`)),
    ).toBeInTheDocument()
  })

  it('affiche les réseaux sociaux configurés, dans un nouvel onglet', () => {
    renderFooter([
      { network: 'instagram', url: 'https://instagram.com/magnify' },
      { network: 'youtube', url: 'https://youtube.com/@magnify' },
      { network: 'linkedin', url: 'https://www.linkedin.com/company/magnify-music/' },
    ])

    const instagram = screen.getByRole('link', { name: /instagram/i })
    expect(instagram).toHaveAttribute('href', 'https://instagram.com/magnify')
    expect(instagram).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: /youtube/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /linkedin/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument()
  })

  it('n’affiche pas de bloc réseaux sociaux sans lien configuré', () => {
    renderFooter([])

    expect(screen.queryByRole('list', { name: /réseaux sociaux/i })).not.toBeInTheDocument()
  })
})
