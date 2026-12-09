import { describe, expect, it } from 'vitest'

import { fromDateTimeLocal, toDateTimeLocal } from './format'

describe('format', () => {
  it('convertit aller-retour une date pour le champ datetime-local', () => {
    const local = '2026-12-31T21:30'

    expect(toDateTimeLocal(fromDateTimeLocal(local))).toBe(local)
  })

  it('envoie une date avec fuseau horaire', () => {
    expect(fromDateTimeLocal('2026-12-31T21:30')).toMatch(/Z$/)
  })
})
