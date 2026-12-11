import { useEffect, useRef, useState } from 'react'

import { useAsync } from '../../../hooks/useAsync'
import { royaltiesApi } from '../../../services/api/admin'
import type { RoyaltyDashboard, RoyaltyFilters } from '../../../types/royalty'
import { errorMessage } from '../../../utils/errors'
import { ErrorBanner, Loading, SuccessBanner } from '../../components/Feedback'
import { formatDateTime } from '../../format'
import MonthlyChart from './MonthlyChart'
import RankingTable from './RankingTable'
import {
  countryName,
  formatCount,
  formatEur,
  formatMonth,
  formatUsd,
} from './royaltyFormat'

type FilterKey = keyof RoyaltyFilters

const CHIP_LABELS: Partial<Record<FilterKey, string>> = {
  upc: 'Sortie',
  isrc: 'Titre',
  country: 'Pays',
}

function RoyaltiesPage() {
  const [filters, setFilters] = useState<RoyaltyFilters>({})
  const [chipLabels, setChipLabels] = useState<Partial<Record<FilterKey, string>>>({})
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{
    key: string
    dashboard: RoyaltyDashboard | null
    error: string | null
  } | null>(null)
  const options = useAsync(() => royaltiesApi.dashboard({}, 200))
  const imports = useAsync(royaltiesApi.imports)
  const requestKey = `${JSON.stringify(filters)}#${version}`

  useEffect(() => {
    let cancelled = false
    royaltiesApi
      .dashboard(filters)
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, dashboard: data, error: null })
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult((current) => ({
            key: requestKey,
            dashboard: current?.dashboard ?? null,
            error: errorMessage(err),
          }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [filters, requestKey])

  const dashboard = result?.dashboard ?? null
  const error = result?.key === requestKey ? result.error : null
  const loading = result?.key !== requestKey

  const setFilter = (key: FilterKey, value: string | undefined, label?: string) => {
    setFilters((current) => ({ ...current, [key]: value || undefined }))
    setChipLabels((current) => ({ ...current, [key]: label }))
  }

  const refreshAll = () => {
    setVersion((v) => v + 1)
    options.reload()
    imports.reload()
  }

  const chips = (Object.keys(CHIP_LABELS) as FilterKey[]).filter((key) => filters[key])
  const hasData = (options.data?.totals.line_count ?? 0) > 0

  return (
    <section className="admin-page royalties">
      <header className="admin-page__header">
        <h1>Revenus</h1>
        {hasData && <ExportButton filters={filters} />}
      </header>

      <ImportPanel onImported={refreshAll} />

      <ErrorBanner message={error ?? options.error} />

      {options.data && !hasData && (
        <p className="admin-muted">
          Aucune donnée pour l’instant. Importe un relevé DistroKid ou iMusician ci-dessus.
        </p>
      )}

      {hasData && (
        <>
          <div className="royalty-filters" role="group" aria-label="Filtres">
            <label>
              Du
              <input
                type="month"
                value={filters.start ?? ''}
                onChange={(e) => setFilter('start', e.target.value)}
              />
            </label>
            <label>
              Au
              <input
                type="month"
                value={filters.end ?? ''}
                onChange={(e) => setFilter('end', e.target.value)}
              />
            </label>
            <label>
              Artiste
              <select
                value={filters.artist ?? ''}
                onChange={(e) => setFilter('artist', e.target.value)}
              >
                <option value="">Tous</option>
                {options.data?.by_artist.map((row) => (
                  <option key={row.key} value={row.key}>
                    {row.label}
                  </option>
                ))}
              </select>
            </label>
            {(options.data?.by_distributor.length ?? 0) > 1 && (
              <label>
                Distributeur
                <select
                  value={filters.distributor ?? ''}
                  onChange={(e) => setFilter('distributor', e.target.value)}
                >
                  <option value="">Tous</option>
                  {options.data?.by_distributor.map((row) => (
                    <option key={row.key} value={row.key}>
                      {row.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Plateforme
              <select
                value={filters.store ?? ''}
                onChange={(e) => setFilter('store', e.target.value)}
              >
                <option value="">Toutes</option>
                {options.data?.by_store.map((row) => (
                  <option key={row.key} value={row.key}>
                    {row.label}
                  </option>
                ))}
              </select>
            </label>
            {chips.map((key) => (
              <button
                key={key}
                type="button"
                className="royalty-chip"
                onClick={() => setFilter(key, undefined)}
                aria-label={`Retirer le filtre ${CHIP_LABELS[key]}`}
              >
                {CHIP_LABELS[key]} : {chipLabels[key] ?? filters[key]} ×
              </button>
            ))}
            {Object.values(filters).some(Boolean) && (
              <button
                type="button"
                className="admin-button admin-button--ghost"
                onClick={() => {
                  setFilters({})
                  setChipLabels({})
                }}
              >
                Tout effacer
              </button>
            )}
          </div>

          {loading && !dashboard && <Loading />}
          {dashboard && (
            <div className={loading ? 'royalty-dashboard is-loading' : 'royalty-dashboard'}>
              <Totals dashboard={dashboard} />

              {dashboard.estimated_months.length > 0 && (
                <p className="admin-banner admin-banner--info">
                  Taux BCE pas encore publié pour{' '}
                  {dashboard.estimated_months.map((m) => formatMonth(m, true)).join(', ')} :
                  les euros de ce mois sont estimés avec le dernier taux connu et seront
                  corrigés au prochain import.
                </p>
              )}

              <section className="admin-panel">
                <h2>Gains par mois (€)</h2>
                <MonthlyChart
                  months={dashboard.by_month}
                  estimated={dashboard.estimated_months}
                />
              </section>

              <div className="royalty-grid">
                <RankingTable
                  title="Artistes"
                  rows={dashboard.by_artist}
                  onSelect={(row) => setFilter('artist', row.key)}
                />
                <RankingTable
                  title="Sorties"
                  rows={dashboard.by_release}
                  onSelect={(row) => setFilter('upc', row.key, row.label)}
                />
                <RankingTable
                  title="Titres"
                  rows={dashboard.by_track}
                  onSelect={(row) => setFilter('isrc', row.key, row.label)}
                />
                <RankingTable
                  title="Plateformes"
                  rows={dashboard.by_store}
                  onSelect={(row) => setFilter('store', row.key)}
                />
                {dashboard.by_distributor.length > 1 && (
                  <RankingTable
                    title="Distributeurs"
                    rows={dashboard.by_distributor}
                    onSelect={(row) => setFilter('distributor', row.key)}
                  />
                )}
                <RankingTable
                  title="Pays"
                  rows={dashboard.by_country}
                  formatLabel={(row) => countryName(row.key)}
                  onSelect={(row) => setFilter('country', row.key, countryName(row.key))}
                />
              </div>
            </div>
          )}
        </>
      )}

      <ImportHistory imports={imports.data} />
    </section>
  )
}

function Totals({ dashboard }: { dashboard: RoyaltyDashboard }) {
  const { totals } = dashboard
  const period =
    totals.first_month && totals.last_month
      ? `${formatMonth(totals.first_month)} → ${formatMonth(totals.last_month)}`
      : '—'

  return (
    <div className="admin-stats">
      <div className="royalty-stat">
        <span className="royalty-stat__label">Revenus générés</span>
        <span className="royalty-stat__value">{formatEur(totals.earnings_eur)}</span>
        <span className="royalty-stat__detail">{formatUsd(totals.earnings_usd)} générés (avant retraits)</span>
      </div>
      <div className="royalty-stat">
        <span className="royalty-stat__label">Écoutes et ventes</span>
        <span className="royalty-stat__value">{formatCount(totals.quantity)}</span>
        <span className="royalty-stat__detail">{formatCount(totals.line_count)} lignes</span>
      </div>
      <div className="royalty-stat">
        <span className="royalty-stat__label">Période</span>
        <span className="royalty-stat__value royalty-stat__value--small">{period}</span>
        <span className="royalty-stat__detail">mois de vente</span>
      </div>
    </div>
  )
}

function ImportPanel({ onImported }: { onImported: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const submit = async () => {
    if (!file) return
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const result = await royaltiesApi.importReport(file)
      const replaced = result.replaced_line_count
        ? `, ${formatCount(result.replaced_line_count)} anciennes lignes remplacées`
        : ''
      setSuccess(
        `${result.distributor} : ${formatCount(result.line_count)} lignes importées${replaced}.`,
      )
      setFile(null)
      if (input.current) input.current.value = ''
      onImported()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin-panel royalty-import">
      <h2>Importer un relevé de ventes</h2>
      <p className="admin-muted">
        DistroKid (export « Excruciating detail ») ou iMusician (relevé de ventes), le format est
        reconnu tout seul. Tu peux réimporter tout l’historique : les lignes déjà présentes sont
        remplacées, rien n’est compté deux fois.
      </p>
      <div className="royalty-import__row">
        <label className="visually-hidden" htmlFor="royalty-file">
          Relevé de ventes
        </label>
        <input
          id="royalty-file"
          ref={input}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button
          type="button"
          className="admin-button admin-button--primary"
          disabled={!file || busy}
          onClick={submit}
        >
          {busy ? 'Import en cours…' : 'Importer'}
        </button>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
    </section>
  )
}

function ExportButton({ filters }: { filters: RoyaltyFilters }) {
  const [error, setError] = useState<string | null>(null)

  const download = async () => {
    setError(null)
    try {
      const blob = await royaltiesApi.exportCsv(filters)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `revenus${filters.artist ? `-${filters.artist}` : ''}.csv`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div>
      <button type="button" className="admin-button" onClick={download}>
        Exporter en CSV
      </button>
      <ErrorBanner message={error} />
    </div>
  )
}

function ImportHistory({ imports }: { imports: RoyaltyImportList }) {
  if (!imports || imports.length === 0) return null

  return (
    <section className="admin-panel">
      <h2>Historique des imports</h2>
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">Fichier</th>
            <th scope="col">Distributeur</th>
            <th scope="col">Importé le</th>
            <th scope="col" className="royalty-num">
              Lignes
            </th>
            <th scope="col" className="royalty-num">
              Montant
            </th>
          </tr>
        </thead>
        <tbody>
          {imports.map((item) => (
            <tr key={item.id}>
              <td>{item.filename}</td>
              <td>{item.distributor}</td>
              <td>{formatDateTime(item.imported_at)}</td>
              <td className="royalty-num">{formatCount(item.line_count)}</td>
              <td className="royalty-num">{formatUsd(item.total_earnings_usd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

type RoyaltyImportList = Awaited<ReturnType<typeof royaltiesApi.imports>> | null

export default RoyaltiesPage
