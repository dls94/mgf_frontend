export interface RoyaltyImport {
  id: string
  filename: string
  line_count: number
  replaced_line_count: number
  first_date_inserted: string
  last_date_inserted: string
  total_earnings_usd: number
  imported_by: string | null
  distributor: string
  imported_at: string
}

export interface RoyaltyBucket {
  key: string
  label: string
  quantity: number
  earnings_usd: number
  earnings_eur: number
}

export interface RoyaltyTotals {
  quantity: number
  earnings_usd: number
  earnings_eur: number
  line_count: number
  first_month: string | null
  last_month: string | null
}

export interface RoyaltyDashboard {
  totals: RoyaltyTotals
  by_month: RoyaltyBucket[]
  by_artist: RoyaltyBucket[]
  by_release: RoyaltyBucket[]
  by_track: RoyaltyBucket[]
  by_store: RoyaltyBucket[]
  by_country: RoyaltyBucket[]
  by_distributor: RoyaltyBucket[]
  /** Mois convertis avec un taux BCE pas encore publié (estimation). */
  estimated_months: string[]
}

export interface RoyaltyFilters {
  start?: string
  end?: string
  artist?: string
  upc?: string
  isrc?: string
  store?: string
  country?: string
  distributor?: string
}
