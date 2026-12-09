import { Link } from 'react-router-dom'

import PageHeader from '../../components/layout/PageHeader/PageHeader'
import './Legal.css'

function Legal() {
  return (
    <>
      <PageHeader title="Mentions légales" />

      <div className="page-content page-content--narrow legal">
        <h2>Éditeur du site</h2>
        <p>
          Le site magnifymusic.fr est édité par Magnify Music, label de musique indépendant.
          Pour toute demande, utilisez notre <Link to="/contact">formulaire de contact</Link>.
        </p>
        <p>SIRET : 910 766 955 00017</p>
        <p>Directeur de la publication : David Nelson Domingos</p>

        <h2>Hébergement</h2>
        <p>OVH SAS, 2 rue Kellermann, 59100 Roubaix, France.</p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes, pochettes, photos et enregistrements présentés sur ce site appartiennent à
          Magnify Music ou à leurs auteurs. Toute reproduction sans autorisation est interdite.
        </p>

        <h2>Données personnelles</h2>
        <p>
          Les informations envoyées via le formulaire de contact servent uniquement à vous
          répondre. Vous pouvez demander leur suppression à tout moment en nous écrivant.
        </p>
      </div>
    </>
  )
}

export default Legal
