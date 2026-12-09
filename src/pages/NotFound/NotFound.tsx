import { Link } from 'react-router-dom'

import PageHeader from '../../components/layout/PageHeader/PageHeader'

function NotFound() {
  return (
    <>
      <PageHeader title="Page introuvable">
        Cette page n’existe pas ou a été déplacée.
      </PageHeader>
      <div className="page-content">
        <Link className="button-gold" to="/">
          Retour à l’accueil
        </Link>
      </div>
    </>
  )
}

export default NotFound
