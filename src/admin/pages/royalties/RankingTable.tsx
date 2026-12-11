import type { RoyaltyBucket } from '../../../types/royalty'
import { formatCount, formatEur, formatUsd } from './royaltyFormat'

interface Props {
  title: string
  rows: RoyaltyBucket[]
  /** Clic sur une ligne : filtre le dashboard sur cette valeur. */
  onSelect?: (row: RoyaltyBucket) => void
  formatLabel?: (row: RoyaltyBucket) => string
  quantityLabel?: string
}

function RankingTable({ title, rows, onSelect, formatLabel, quantityLabel = 'Écoutes' }: Props) {
  const max = Math.max(...rows.map((row) => row.earnings_eur), 0) || 1

  return (
    <section className="admin-panel royalty-ranking">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="admin-muted">Aucune donnée.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col" className="royalty-num">
                Gains
              </th>
              <th scope="col" className="royalty-num">
                {quantityLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const label = formatLabel ? formatLabel(row) : row.label
              return (
                <tr key={row.key}>
                  <td>
                    {onSelect ? (
                      <button
                        type="button"
                        className="royalty-link"
                        title="Filtrer le tableau de bord"
                        onClick={() => onSelect(row)}
                      >
                        {label}
                      </button>
                    ) : (
                      label
                    )}
                    <span
                      className="royalty-share"
                      style={{ width: `${(Math.max(row.earnings_eur, 0) / max) * 100}%` }}
                    />
                  </td>
                  <td className="royalty-num">
                    {formatEur(row.earnings_eur)}
                    <div className="admin-muted">{formatUsd(row.earnings_usd)}</div>
                  </td>
                  <td className="royalty-num">{formatCount(row.quantity)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default RankingTable
