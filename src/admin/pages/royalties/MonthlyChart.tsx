import { useState } from 'react'

import type { RoyaltyBucket } from '../../../types/royalty'
import { formatCount, formatEur, formatMonth, formatUsd } from './royaltyFormat'

interface Props {
  months: RoyaltyBucket[]
  estimated: string[]
}

/** Gains en euros mois par mois (une seule série : pas de légende). */
function MonthlyChart({ months, estimated }: Props) {
  const [active, setActive] = useState<string | null>(null)

  if (months.length === 0) {
    return <p className="admin-muted">Aucune vente sur la période.</p>
  }

  const max = Math.max(...months.map((m) => m.earnings_eur), 0) || 1
  const current = months.find((m) => m.key === active) ?? null
  const yearTicks = months.filter((m, i) => i === 0 || m.key.endsWith('-01'))

  return (
    <figure className="royalty-chart">
      <div className="royalty-chart__tooltip" aria-live="polite">
        {current ? (
          <>
            <strong>{formatMonth(current.key, true)}</strong>
            <span>
              {formatEur(current.earnings_eur)}
              {estimated.includes(current.key) && ' (taux estimé)'}
            </span>
            <span className="admin-muted">
              {formatUsd(current.earnings_usd)} · {formatCount(current.quantity)} écoutes
            </span>
          </>
        ) : (
          <span className="admin-muted">
            Survole une barre pour voir le détail du mois. Max : {formatEur(max)}
          </span>
        )}
      </div>
      <div className="royalty-chart__plot" onMouseLeave={() => setActive(null)}>
        {months.map((month) => {
          const height = Math.max((Math.max(month.earnings_eur, 0) / max) * 100, 0.5)
          return (
            <button
              key={month.key}
              type="button"
              className={`royalty-chart__slot${active === month.key ? ' is-active' : ''}`}
              aria-label={`${formatMonth(month.key, true)} : ${formatEur(month.earnings_eur)}`}
              onMouseEnter={() => setActive(month.key)}
              onFocus={() => setActive(month.key)}
            >
              <span className="royalty-chart__bar" style={{ height: `${height}%` }} />
            </button>
          )
        })}
      </div>
      <div className="royalty-chart__axis" aria-hidden="true">
        {months.map((month) => (
          <span key={month.key}>
            {yearTicks.includes(month) ? formatMonth(month.key) : ''}
          </span>
        ))}
      </div>
    </figure>
  )
}

export default MonthlyChart
