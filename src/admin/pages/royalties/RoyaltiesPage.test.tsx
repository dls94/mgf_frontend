import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { royaltiesApi } from '../../../services/api/admin'
import { renderAt } from '../../../test/auth'
import type { RoyaltyBucket, RoyaltyDashboard } from '../../../types/royalty'
import RoyaltiesPage from './RoyaltiesPage'

vi.mock('../../../services/api/admin', () => ({
  royaltiesApi: { dashboard: vi.fn(), imports: vi.fn(), importReport: vi.fn(), exportCsv: vi.fn() },
}))

const bucket = (key: string, eur: number, label = key): RoyaltyBucket => ({
  key,
  label,
  quantity: 100,
  earnings_usd: eur * 1.1,
  earnings_eur: eur,
})

const empty: RoyaltyDashboard = {
  totals: {
    quantity: 0,
    earnings_usd: 0,
    earnings_eur: 0,
    line_count: 0,
    first_month: null,
    last_month: null,
  },
  by_month: [],
  by_artist: [],
  by_release: [],
  by_track: [],
  by_store: [],
  by_country: [],
  by_distributor: [],
  estimated_months: [],
}

const full: RoyaltyDashboard = {
  totals: {
    quantity: 1009421,
    earnings_usd: 3756.36,
    earnings_eur: 3478.11,
    line_count: 34723,
    first_month: '2023-01-01',
    last_month: '2026-10-01',
  },
  by_month: [bucket('2026-09', 30), bucket('2026-10', 20)],
  by_artist: [bucket('Roxy Olua', 3392), bucket('Paola Adams', 18)],
  by_release: [bucket('198027813915', 3000, 'Éclat')],
  by_track: [bucket('FR9W1', 500, 'Le Beau Jour')],
  by_store: [bucket('Spotify', 1300)],
  by_country: [bucket('FR', 900)],
  by_distributor: [bucket('DistroKid', 2400), bucket('iMusician', 1050)],
  estimated_months: ['2026-10'],
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(royaltiesApi.imports).mockResolvedValue([])
})

describe('page Revenus', () => {
  it('invite à importer un premier rapport quand il n’y a pas de données', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(empty)

    renderAt(<RoyaltiesPage />)

    expect(await screen.findByText(/aucune donnée pour l’instant/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /exporter/i })).not.toBeInTheDocument()
  })

  it('affiche les totaux en euros et en dollars, les classements et les mois estimés', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(full)

    renderAt(<RoyaltiesPage />)

    expect(await screen.findByText(/3\s?478,11\s?€/)).toBeInTheDocument()
    expect(screen.getByText(/3\s?756,36\s?\$US générés/)).toBeInTheDocument()
    expect(screen.getByText(/^1\s?009\s?421$/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Éclat' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'France' })).toBeInTheDocument()
    expect(screen.getByText(/taux BCE pas encore publié pour octobre 2026/i)).toBeInTheDocument()
  })

  it('filtre sur un artiste en cliquant dans le classement', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(full)
    renderAt(<RoyaltiesPage />)

    const artists = (await screen.findByRole('heading', { name: 'Artistes' })).closest('section')!
    await userEvent.click(within(artists).getByRole('button', { name: 'Paola Adams' }))

    await waitFor(() =>
      expect(royaltiesApi.dashboard).toHaveBeenCalledWith({ artist: 'Paola Adams' }),
    )
    expect(screen.getByRole('combobox', { name: 'Artiste' })).toHaveValue('Paola Adams')
  })

  it('filtre sur une sortie et retire le filtre', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(full)
    renderAt(<RoyaltiesPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Éclat' }))
    await waitFor(() =>
      expect(royaltiesApi.dashboard).toHaveBeenCalledWith({ upc: '198027813915' }),
    )

    await userEvent.click(screen.getByRole('button', { name: /retirer le filtre sortie/i }))
    await waitFor(() => expect(royaltiesApi.dashboard).toHaveBeenLastCalledWith({ upc: undefined }))
  })

  it('importe un fichier puis recharge le tableau de bord', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(empty)
    vi.mocked(royaltiesApi.importReport).mockResolvedValue({
      id: 'i1',
      filename: 'results.csv',
      line_count: 34723,
      replaced_line_count: 0,
      first_date_inserted: '2023-03-13',
      last_date_inserted: '2026-11-27',
      total_earnings_usd: 3756.36,
      imported_by: null,
      distributor: 'iMusician',
      imported_at: '2026-12-11T12:00:00Z',
    })
    renderAt(<RoyaltiesPage />)
    await screen.findByText(/aucune donnée/i)
    const calls = vi.mocked(royaltiesApi.dashboard).mock.calls.length

    const file = new File(['x'], 'results.csv', { type: 'text/csv' })
    await userEvent.upload(screen.getByLabelText('Relevé de ventes'), file)
    await userEvent.click(screen.getByRole('button', { name: 'Importer' }))

    expect(await screen.findByText(/iMusician : 34\s?723 lignes importées/)).toBeInTheDocument()
    expect(royaltiesApi.importReport).toHaveBeenCalledWith(file)
    await waitFor(() =>
      expect(vi.mocked(royaltiesApi.dashboard).mock.calls.length).toBeGreaterThan(calls),
    )
  })

  it('affiche l’erreur d’un import refusé', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(empty)
    vi.mocked(royaltiesApi.importReport).mockRejectedValue(
      new Error('Ce fichier ne ressemble pas à un rapport DistroKid détaillé.'),
    )
    renderAt(<RoyaltiesPage />)
    await screen.findByText(/aucune donnée/i)

    await userEvent.upload(screen.getByLabelText('Relevé de ventes'), new File(['x'], 'a.csv'))
    await userEvent.click(screen.getByRole('button', { name: 'Importer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/ne ressemble pas/)
  })

  it('filtre sur un distributeur', async () => {
    vi.mocked(royaltiesApi.dashboard).mockResolvedValue(full)
    renderAt(<RoyaltiesPage />)

    const panel = (await screen.findByRole('heading', { name: 'Distributeurs' })).closest('section')!
    await userEvent.click(within(panel).getByRole('button', { name: 'iMusician' }))

    await waitFor(() =>
      expect(royaltiesApi.dashboard).toHaveBeenCalledWith({ distributor: 'iMusician' }),
    )
    expect(screen.getByRole('combobox', { name: 'Distributeur' })).toHaveValue('iMusician')
  })
})
