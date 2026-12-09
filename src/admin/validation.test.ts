import { describe, expect, it } from 'vitest'

import { formatDuration, isEmail, isUrl, parseDuration } from './validation'

describe('validation', () => {
  it('reconnaît un email', () => {
    expect(isEmail('contact@magnifymusic.fr')).toBe(true)
    expect(isEmail('contact@')).toBe(false)
    expect(isEmail('pas un email')).toBe(false)
  })

  it('reconnaît une URL http(s)', () => {
    expect(isUrl('https://open.spotify.com/artist/1')).toBe(true)
    expect(isUrl('ftp://example.com')).toBe(false)
    expect(isUrl('example.com')).toBe(false)
  })

  it('lit une durée en minutes:secondes ou en secondes', () => {
    expect(parseDuration('3:25')).toBe(205)
    expect(parseDuration('95')).toBe(95)
    expect(parseDuration('3:75')).toBeNull()
    expect(parseDuration('0:00')).toBeNull()
    expect(parseDuration('abc')).toBeNull()
  })

  it('formate une durée en minutes:secondes', () => {
    expect(formatDuration(205)).toBe('3:25')
    expect(formatDuration(60)).toBe('1:00')
  })
})
