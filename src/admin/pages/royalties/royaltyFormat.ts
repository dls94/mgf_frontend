const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const usd = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' })
const count = new Intl.NumberFormat('fr-FR')
const monthFormatter = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' })
const longMonthFormatter = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

let regionNames: Intl.DisplayNames | null = null
try {
  regionNames = new Intl.DisplayNames(['fr'], { type: 'region' })
} catch {
  regionNames = null
}

export const formatEur = (value: number) => eur.format(value)
export const formatUsd = (value: number) => usd.format(value)
export const formatCount = (value: number) => count.format(value)

function toDate(month: string): Date {
  const [year, m] = month.split('-').map(Number)
  return new Date(year, m - 1, 1)
}

/** « 2026-10 » ou « 2026-10-01 » → « oct. 2026 » */
export function formatMonth(month: string, long = false): string {
  return (long ? longMonthFormatter : monthFormatter).format(toDate(month))
}

/** Code pays ISO → nom en français (« FR » → « France »). */
export function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code
  try {
    return regionNames?.of(code) ?? code
  } catch {
    return code
  }
}
