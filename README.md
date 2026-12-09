# Magnify Music — frontend

Vitrine publique et back-office du label (React 19, Vite, TypeScript, react-router).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

L'API (`mgf_api`) doit tourner sur `http://localhost:8000` (voir `.env.development`,
variable `VITE_API_BASE_URL`).

## Back-office

- Adresse : `/admin` (redirige vers `/admin/login` si vous n'êtes pas connecté).
- Réservé aux comptes `ADMIN`. Un compte `ARTIST` voit « Accès réservé » en attendant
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
