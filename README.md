# Magnify Music — frontend

Vitrine publique et back-office du label (React 19, Vite, TypeScript, react-router).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

L'API (`mgf_api`) doit tourner sur `http://localhost:8000` (voir `.env.development`,
variable `VITE_API_BASE_URL`).

## Vitrine

Pages : accueil (`/`), artistes, sorties, concerts, contact (`/contact`, relié à
`POST /contact` avec un pot de miel anti-spam), mentions légales (`/mentions-legales`).

Réseaux sociaux du pied de page : Instagram, Facebook, LinkedIn et YouTube du label sont
renseignés dans `src/config/site.ts`. Une variable d'environnement (dans
`.env.production` ou `.env.local`) remplace un lien ou ajoute un réseau ; un réseau
sans adresse n'est pas affiché :

```bash
VITE_SOCIAL_SPOTIFY_URL=https://open.spotify.com/...
VITE_SOCIAL_INSTAGRAM_URL=https://instagram.com/...
VITE_SOCIAL_FACEBOOK_URL=https://facebook.com/...
VITE_SOCIAL_LINKEDIN_URL=https://www.linkedin.com/company/...
VITE_SOCIAL_YOUTUBE_URL=https://youtube.com/@...
VITE_SOCIAL_TIKTOK_URL=https://tiktok.com/@...
```

## Back-office

- Adresse : `/admin` (redirige vers `/admin/login` si vous n'êtes pas connecté).
- Comptes `ADMIN` : accès complet. Comptes `EDITOR` : contenu du site uniquement (ni revenus,
  ni messages, ni utilisateurs). Un compte `ARTIST` voit « Accès réservé » en attendant
  l'espace artiste.
- Premier administrateur : depuis `mgf_api/mgf_api`, `PYTHONPATH=src:. uv run python -m scripts.create_admin`.
- La session (jeton JWT) est gardée dans le navigateur jusqu'à son expiration ; si l'API
  refuse le jeton, on revient à la page de connexion.

Contenu géré : artistes, sorties (morceaux, publication, sortie à la une), événements
(publication), actualités (publication), messages du formulaire de contact, utilisateurs
et rôles. Les sorties, événements et actualités sont créés en brouillon : seuls les
contenus publiés apparaissent sur la vitrine.

## Vérifications

```bash
npm test           # vitest
npm run lint       # oxlint
npm run build      # tsc + vite build
```

## Déploiement

`Dockerfile` construit le site (`npm run build`) et le sert avec Caddy
(`deploy/Caddyfile`, routes de l'application renvoyées vers `index.html`). L'API est
appelée sur le même domaine (`VITE_API_BASE_URL=/api/v1` par défaut). Le déploiement
préprod/prod est décrit dans `mgf_api/deploy/README.md`.

CI : à chaque PR, lint + tests + build (GitHub Actions). Après fusion sur `main`, si tout
passe, la préprod est mise à jour automatiquement (secrets `VPS_SSH_KEY` et
`VPS_KNOWN_HOSTS`, voir `mgf_api/deploy/README.md`).
