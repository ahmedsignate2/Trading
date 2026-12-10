# Site de Veille Marchés Publics

Page d'accueil du service, servie par le Worker `appels-offres` (dossier `../appels-offres`, réglage `[assets]` de `wrangler.toml`).
Le formulaire d'essai envoie à `POST /essai` du Worker : la demande apparaît dans l'admin (page « site ») et en alerte Telegram.

React 18, Vite, TypeScript, Tailwind CSS 3, framer-motion, React Three Fiber, drei, Lenis, lucide-react.

```bash
npm install
npm run dev      # aperçu seul, http://localhost:5173 (le formulaire n'a pas de Worker derrière)
npm run build    # dist/, à construire avant de déployer le Worker
```

- `src/donnees.ts` : tous les textes, chiffres, exemples et questions.
- `src/components/Sculpture.tsx` : le ruban de 150 plaques (un seul `InstancedMesh`) sur un ressort à 2 spires.
- `src/components/Sections.tsx` : fonctionnement, exemple d'e-mail, mémoire, questions, essai, pied de page.

Chiffres : moyennes des avis publiés au BOAMP du 4 novembre au 9 décembre 2026 (7 550 appels d'offres en 35 jours, dont 2 010 de travaux).
L'exemple d'e-mail reprend trois avis réels ; les scores sont illustratifs. L'extrait de mémoire est un exemple.

Notes techniques :
- `three` est épinglé en 0.170 : `SoftShadows` de drei 9 ne compile plus avec three 0.187.
- `@studio-freight/react-lenis` est déprécié (renommé `lenis`) mais fonctionne avec React 18.
- La police est hébergée avec le site (`@fontsource/plus-jakarta-sans`), sans appel à Google Fonts.
- Un bouton met la sculpture en pause ; elle est arrêtée d'office si le système demande moins de mouvement.
