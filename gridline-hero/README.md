# Gridline — hero 3D minimaliste

React 18, Vite, TypeScript, Tailwind CSS 3, framer-motion, React Three Fiber, drei, Lenis, lucide-react.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

- `src/components/Sculpture.tsx` : le ruban de 150 plaques arrondies (un seul `InstancedMesh`) qui suit un ressort à 2 spires.
- `src/components/ThreeCanvas.tsx` : la scène, l'éclairage studio et les ombres douces.
- `src/components/Navbar.tsx` : barre transparente qui devient une pilule de verre après 50 px de défilement.
- `src/components/Hero.tsx` : textes, boutons et chiffres, avec les apparitions framer-motion.

Notes :
- `three` est épinglé en 0.170 : `SoftShadows` de drei 9 ne compile plus avec three 0.187.
- `@studio-freight/react-lenis` est déprécié (renommé `lenis`) mais fonctionne avec React 18.
- Un bouton met la sculpture en pause ; elle est arrêtée d'office si le système demande moins de mouvement.
- Les chiffres (200+, 98 %, 15+) et la vidéo « Watch Intro » sont des contenus d'exemple.
