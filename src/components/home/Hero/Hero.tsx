import { Link } from 'react-router-dom'

import './Hero.css'

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__inner">
        <h1 id="hero-heading">Vibrez au rythme de nos artistes.</h1>

        <p className="hero__description">
          Écoutez, explorez, découvrez l’avenir de la musique indépendante.
        </p>

        <Link className="hero__cta" to="/artists">
          Explorer les artistes
        </Link>
      </div>

      <span className="hero__badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 10v4M10 7v10M14 9v6M18 11v2" />
        </svg>
      </span>
    </section>
  )
}

export default Hero
