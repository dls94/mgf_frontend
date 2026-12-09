import PageHeader from '../../components/layout/PageHeader/PageHeader'
import ReleaseCard from '../../components/releases/ReleaseCard/ReleaseCard'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getArtists } from '../../services/api/artists'
import { getReleases } from '../../services/api/releases'
import { newestFirst } from '../../utils/format'
import '../pages.css'

function Releases() {
  const releases = useAsync(getReleases)
  const artists = useAsync(getArtists)
  const list = newestFirst(releases.data ?? [])

  const nameOf = (id: string | null) =>
    artists.data?.find((artist) => artist.id === id)?.name ?? null

  return (
    <>
      <PageHeader title="Sorties">Singles, EP et albums du label, du plus récent au plus ancien.</PageHeader>

      <section className="page-band" aria-label="Catalogue des sorties">
        <div className="page-content">
          <LoadState
            loading={releases.loading}
            error={releases.error}
            isEmpty={list.length === 0}
            emptyMessage="Le catalogue arrive bientôt."
            errorMessage="Impossible de charger le catalogue pour le moment."
            onRetry={releases.reload}
          >
            <div className="page-grid">
              {list.map((release) => (
                <ReleaseCard key={release.id} release={release} artistName={nameOf(release.artist_id)} />
              ))}
            </div>
          </LoadState>
        </div>
      </section>
    </>
  )
}

export default Releases
