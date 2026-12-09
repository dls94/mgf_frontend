import { describe, expect, it } from 'vitest'

import { socialLinks } from './site'

describe('socialLinks', () => {
  it('pointe par défaut vers les comptes du label', () => {
    expect(socialLinks).toEqual([
      { network: 'instagram', url: 'https://www.instagram.com/magnifymusic_/' },
      { network: 'facebook', url: 'https://www.facebook.com/share/1ADVJWZ6wN/' },
      { network: 'linkedin', url: 'https://www.linkedin.com/company/magnify-music/' },
      { network: 'youtube', url: 'https://www.youtube.com/@magnifymusic_' },
    ])
  })
})
