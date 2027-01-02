import { Link } from 'react-router-dom'

import type { Moment } from '../../../types/moment'
import { formatLongDate } from '../../../utils/format'
// Charte Magnify Moment (variables .moments) et vignette vidéo.
import '../../../pages/MagnifyMoments/MagnifyMoments.css'
import './LatestMoment.css'

interface LatestMomentProps {
  moment: Moment
}

function LatestMoment({ moment }: LatestMomentProps) {
  return (
    <section className="moments latest-moment" aria-labelledby="latest-moment-heading">
      <div className="latest-moment__inner">
        <a
          className="moments__thumb latest-moment__thumb"
          href={moment.youtube_url}
          target="_blank"
          rel="noreferrer"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img src={moment.thumbnail_url} alt="" loading="lazy" />
          <span className="moments__play" />
        </a>

        <div>
          <h2 id="latest-moment-heading" className="latest-moment__heading">
            Dernier Magnify Moment
          </h2>
          <h3 className="latest-moment__guest">{moment.guest_name}</h3>
          {moment.title && <p className="latest-moment__title">{moment.title}</p>}
          {moment.recorded_on && (
            <p className="latest-moment__date">{formatLongDate(moment.recorded_on)}</p>
          )}

          <div className="latest-moment__actions">
            <a
              className="latest-moment__watch"
              href={moment.youtube_url}
              target="_blank"
              rel="noreferrer"
            >
              Regarder la vidéo
              <span className="visually-hidden"> (YouTube, nouvel onglet)</span>
            </a>
            <Link className="latest-moment__all" to="/magnify-moment">
              Tous les passages
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LatestMoment
