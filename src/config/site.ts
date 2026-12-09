// Réglages de la vitrine, modifiables sans toucher aux composants.

export type SocialNetwork = 'spotify' | 'instagram' | 'facebook' | 'youtube' | 'tiktok'

export interface SocialLink {
  network: SocialNetwork
  url: string
}

const env = import.meta.env

/**
 * Réseaux sociaux affichés dans le pied de page. Chaque lien vient d'une
 * variable d'environnement (VITE_SOCIAL_INSTAGRAM_URL, etc.) ; un réseau sans
 * adresse n'est simplement pas affiché.
 */
export const socialLinks: SocialLink[] = (
  [
    ['spotify', env.VITE_SOCIAL_SPOTIFY_URL],
    ['instagram', env.VITE_SOCIAL_INSTAGRAM_URL],
    ['facebook', env.VITE_SOCIAL_FACEBOOK_URL],
    ['youtube', env.VITE_SOCIAL_YOUTUBE_URL],
    ['tiktok', env.VITE_SOCIAL_TIKTOK_URL],
  ] as [SocialNetwork, string | undefined][]
)
  .filter(([, url]) => Boolean(url))
  .map(([network, url]) => ({ network, url: url as string }))
