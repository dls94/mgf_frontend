import logo from '../../assets/magnify-moment-logo.png'
import LoadState from '../../components/ui/LoadState'
import { MOMENTS_DEFAULT_BODY, MOMENTS_TITLE } from '../../config/moments'
import { useAsync } from '../../hooks/useAsync'
import { getMomentsPage, getPublishedMoments } from '../../services/api/moments'
import type { Moment } from '../../types/moment'
import './MagnifyMoments.css'

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

function formatDay(value: string): string {
  return dateFormatter.format(new Date(`${value}T00:00:00`))
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function MomentCard({ moment }: { moment: Moment }) {
  return (
    <li>
      <a className="moments__card" href={moment.youtube_url} target="_blank" rel="noopener noreferrer">
        <span className="moments__thumb">
          <img src={moment.thumbnail_url} alt="" loading="lazy" />
          <span className="moments__play" aria-hidden="true" />
        </span>
        <span className="moments__guest">{moment.guest_name}</span>
        {moment.title && <span className="moments__title">{moment.title}</span>}
        {moment.recorded_on && <span className="moments__date">{formatDay(moment.recorded_on)}</span>}
        <span className="visually-hidden"> (vidéo YouTube, nouvel onglet)</span>
      </a>
    </li>
  )
}

/**
 * Page du projet Magnify Moment : lives avec des artistes invités, diffusés sur YouTube.
 * Le style est isolé sous .moments (charte graphique propre au projet).
 */
function MagnifyMoments() {
  const page = useAsync(getMomentsPage)
  const moments = useAsync(getPublishedMoments)
  const list = moments.data ?? []
  const title = page.data?.title ?? MOMENTS_TITLE
  const body = page.data?.body ?? MOMENTS_DEFAULT_BODY

  return (
    <div className="moments">
      <header className="moments__hero">
        <div className="moments__inner">
          <p className="moments__kicker">Une émission Magnify Music</p>
          <h1 className="moments__logo">
            <img src={logo} alt={title} width={356} height={136} />
          </h1>
          {!page.loading && (
            <div className="moments__intro">
              {paragraphs(body).map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          )}
        </div>
      </header>

      <section className="moments__inner moments__list" aria-labelledby="moments-passages">
        <h2 id="moments-passages">Les passages</h2>
        <LoadState
          loading={moments.loading}
          error={moments.error}
          isEmpty={list.length === 0}
          emptyMessage="Les premiers passages arrivent bientôt. Restez à l’écoute !"
          errorMessage="Impossible de charger les passages pour le moment."
          onRetry={moments.reload}
        >
          <ul className="moments__grid">
            {list.map((moment) => (
              <MomentCard key={moment.id} moment={moment} />
            ))}
          </ul>
        </LoadState>
      </section>
    </div>
  )
}

export default MagnifyMoments
