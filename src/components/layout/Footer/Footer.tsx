import { Link } from 'react-router-dom'

import logo from '../../../assets/logo.png'
import { socialLinks, type SocialLink, type SocialNetwork } from '../../../config/site'
import SocialIcon from './SocialIcon'
import './Footer.css'

const NETWORK_LABELS: Record<SocialNetwork, string> = {
  spotify: 'Spotify',
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  tiktok: 'TikTok',
}

interface FooterProps {
  socials?: SocialLink[]
}

function Footer({ socials = socialLinks }: FooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo">
            <img src={logo} alt="Magnify Music" />
          </Link>
          <p className="site-footer__tagline">Music label</p>
        </div>

        <nav className="site-footer__links" aria-label="Liens rapides">
          <p className="site-footer__title">Liens rapides</p>
          <ul>
            <li>
              <Link to="/mentions-legales">Mentions légales</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>
        </nav>

        {socials.length > 0 && (
          <ul className="site-footer__socials" aria-label="Réseaux sociaux">
            {socials.map(({ network, url }) => (
              <li key={network}>
                <a href={url} target="_blank" rel="noreferrer" aria-label={NETWORK_LABELS[network]}>
                  <SocialIcon network={network} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="site-footer__copyright">© {year} Magnify Music. Tous droits réservés.</p>
    </footer>
  )
}

export default Footer
