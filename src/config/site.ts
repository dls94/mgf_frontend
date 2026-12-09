// Réglages de la vitrine, modifiables sans toucher aux composants.

export type SocialNetwork =
  | 'spotify'
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'

export interface SocialLink {
  network: SocialNetwork
  url: string
}

const env = import.meta.env

/**
 * Réseaux sociaux du pied de page, dans l'ordre d'affichage. Les comptes du
 * label sont renseignés ici ; une variable d'environnement
 * (VITE_SOCIAL_INSTAGRAM_URL, etc.) peut remplacer ou ajouter un lien. Un
 * réseau sans adresse n'est pas affiché.
 */
export const socialLinks: SocialLink[] = (
  [
    ['spotify', env.VITE_SOCIAL_SPOTIFY_URL],
    ['instagram', env.VITE_SOCIAL_INSTAGRAM_URL ?? 'https://www.instagram.com/magnifymusic_/'],
    ['facebook', env.VITE_SOCIAL_FACEBOOK_URL ?? 'https://www.facebook.com/share/1ADVJWZ6wN/'],
    [
      'linkedin',
      env.VITE_SOCIAL_LINKEDIN_URL ?? 'https://www.linkedin.com/company/magnify-music/',
    ],
    ['youtube', env.VITE_SOCIAL_YOUTUBE_URL ?? 'https://www.youtube.com/@magnifymusic_'],
    ['tiktok', env.VITE_SOCIAL_TIKTOK_URL],
  ] as [SocialNetwork, string | undefined][]
)
  .filter(([, url]) => Boolean(url))
  .map(([network, url]) => ({ network, url: url as string }))
