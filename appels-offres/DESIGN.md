# Direction artistique

**Idée :** chaque marché est présenté comme un **panneau de chantier** (bandeau « MARCHÉ PUBLIC », acheteur,
montant, date limite, lieu), le panneau que tout patron du BTP voit sur ses chantiers. Celui du premier écran
est posé sur ses deux poteaux.

- **Couleurs :** bleu nuit institutionnel `#0f2a47`, jaune de signalisation `#ffc41f`, gris béton `#e6e9ed`,
  vert « encore ouvert » `#137a43`, orange « à vérifier » `#a84a0c`.
- **Polices :** Barlow Condensed (titres, proche des panneaux routiers) et Barlow (texte), licence OFL,
  hébergées par le Worker (`src/polices/`), sans appel à Google Fonts.
- **Premier écran :** le montant total en très grand, en jaune, puis la phrase « de marchés publics pour vous
  en 30 jours ». Sans montant connu, le nombre de marchés.
- **Mouvement :** discret (secteur administratif). Les mots du titre montent derrière un masque, puis le panneau
  se pose en tournant légèrement. Rien d'autre ne bouge seul. Version mouvement réduit complète.
- **Ordre de la page :** marchés encore ouverts (panneaux, 6 visibles, la suite repliable), marchés clôturés
  (liste compacte), exemple de mémoire (feuille de papier, repliée si longue), e-mail du matin (aperçu avec
  ses vrais marchés), essai gratuit (bande jaune). Barre d'action fixe sur mobile, masquée quand le formulaire
  est à l'écran.
- **Admin :** écran d'application, compact : compteurs, formulaire, une fiche par prospect avec bouton
  « Copier le message ».

Les états « encore ouvert » et les jours restants sont calculés à chaque visite, pas à la création de la page.

## Composants repris de Uiverse.io (licence MIT)

Adaptés aux couleurs, polices et tailles de la page (cibles de 44 px minimum, mouvement réduit respecté) :

- **Bouton à ombre décalée** (andrew-demchenk0, « afraid-squid-51 ») : classe `.relief`, sur les appels à
  l'action principaux. Le bouton s'enfonce au clic, la flèche glisse au survol.
- **Étiquette posée sur le cadre** (kamehame-ha, « lovely-fly-87 ») : classe `.cadre`, formulaire d'essai.
  L'étiquette reste visible pendant la saisie, contrairement à un simple texte d'exemple.
- **Spinner** (mrhyddenn, « massive-newt-28 ») : classe `.rond`, affiché dans le bouton pendant l'envoi
  du formulaire, qui ne peut plus être cliqué deux fois.

Les règles d'ergonomie viennent du skill UI UX Pro Max (`.claude/skills/ui-ux-pro-max`, licence MIT) :
`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<recherche>" --domain ux`.
