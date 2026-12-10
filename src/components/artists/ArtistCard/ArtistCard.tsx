import { Link } from 'react-router-dom'

import type { Artist } from '../../../types/artist'
import './ArtistCard.css'

type ArtistCardProps = {
  artist: Artist
}

function ArtistCard({ artist }: ArtistCardProps) {
  return (
    <article className="artist-card">
      <div className="artist-card__photo">
        {artist.picture_url ? (
          <img src={artist.picture_url} alt={artist.name} loading="lazy" />
        ) : (
          <span className="artist-card__initial" aria-hidden="true">
            {artist.name.charAt(0)}
          </span>
        )}
      </div>

      <h3 className="artist-card__name">
        {/* Le lien couvre toute la carte (voir ::after dans le CSS). */}
        <Link className="artist-card__link" to={`/artists/${artist.id}`}>
          {artist.name}
        </Link>
      </h3>

      {artist.bio && <p className="artist-card__bio">{artist.bio}</p>}

      {(artist.spotify_url || artist.instagram_url) && (
        <div className="artist-card__links">
          {artist.spotify_url && (
            <a href={artist.spotify_url} target="_blank" rel="noreferrer">
              Spotify
            </a>
          )}
          {artist.instagram_url && (
            <a href={artist.instagram_url} target="_blank" rel="noreferrer">
              Instagram
            </a>
          )}
        </div>
      )}
    </article>
  )
}

export default ArtistCard
