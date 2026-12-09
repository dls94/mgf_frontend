import ArtistCard from '../../components/artists/ArtistCard/ArtistCard'
import PageHeader from '../../components/layout/PageHeader/PageHeader'
import LoadState from '../../components/ui/LoadState'
import { useAsync } from '../../hooks/useAsync'
import { getCurrentArtists } from '../../services/api/artists'
import '../pages.css'

function Artists() {
  const artists = useAsync(getCurrentArtists)
  const list = artists.data ?? []

  return (
    <>
      <PageHeader title="Artistes">Les voix et les projets qui font vivre Magnify Music.</PageHeader>

      <section className="page-content" aria-label="Catalogue des artistes">
        <LoadState
          loading={artists.loading}
          error={artists.error}
          isEmpty={list.length === 0}
          emptyMessage="Aucun artiste n’est encore présenté. Revenez bientôt !"
          errorMessage="Impossible de charger les artistes pour le moment."
          onRetry={artists.reload}
        >
          <div className="page-grid">
            {list.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        </LoadState>
      </section>
    </>
  )
}

export default Artists
