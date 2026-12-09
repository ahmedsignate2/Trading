# Design

La référence est `design-system/veille-marches-publics/MASTER.md`, généré par le skill UI UX Pro Max
(`.claude/skills/ui-ux-pro-max`, licence MIT) :

```
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "B2B SaaS public tenders construction SMEs trust professional lead generation report" --design-system
```

- **Motif :** Hero + Features + CTA. Bouton d'essai dans l'en-tête collant et en bas de page.
- **Style :** verre dépoli clair (cartes translucides avec flou d'arrière-plan sur des halos bleu et orange), fond `#F8FAFC`.
  Le mode sombre est écarté, comme l'animation excessive.
- **Couleurs :** bleu de confiance `#2563EB` (principal), orange `#EA580C` pour les appels à l'action, texte `#1E293B`,
  texte secondaire `#475569`, bordures `#E2E8F0`. Ajouts sémantiques : vert « encore ouvert » `#15803D`, ambre « à vérifier » `#B45309`.
- **Police :** Plus Jakarta Sans (400, 600, 700, 800), licence OFL, hébergée par le Worker (`src/polices/`).
- **Icônes :** SVG Lucide (licence ISC), jamais d'emoji.
- **Ordre de la page prospect :** hero (montant, marché le plus proche), marchés encore ouverts, fonctionnement (3 cartes
  et aperçu de l'e-mail du matin), marchés clôturés, exemple de mémoire, bandeau d'essai, pied de page.
- **Admin :** mêmes couleurs et police, cartes blanches sans flou, plus dense.

Contrôles faits (liste du skill) : contraste 4,5:1, focus visible, cibles de 44 px, transitions de 150 à 300 ms,
mouvement réduit respecté, aucun débordement à 375, 768, 1024 et 1440 px.

## Composants repris de Uiverse.io (licence MIT)

- **Étiquette posée sur le cadre** (kamehame-ha, « lovely-fly-87 ») : classe `.cadre`, formulaire d'essai.
- **Spinner** (mrhyddenn, « massive-newt-28 ») : classe `.rond`, dans le bouton pendant l'envoi.
