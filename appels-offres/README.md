# Veille marchés publics : pages « marchés ratés »

Outil de prospection pour vendre une veille des marchés publics aux PME (BTP, services).

Pour chaque prospect, il crée une **page personnelle** qui montre les marchés publics des 30 derniers
jours qui correspondaient à son métier et à sa zone, avec un exemple de mémoire technique déjà rédigé
et un formulaire d'essai gratuit. Vous envoyez le lien par e-mail ou par LinkedIn : pas besoin d'appeler.

## Fonctionnement

| Étape | Ce qui se passe |
|---|---|
| Chaque minute | Le Worker lit les nouveaux avis de marché du BOAMP (données ouvertes, sans clé) et les range dans la base D1 |
| Vous créez un prospect | Dans `/admin` : entreprise, métier, mots-clés, départements, taille maximale |
| Filtre | Les avis de sa zone et de la période sont filtrés par mots-clés (accents et pluriels gérés) |
| Tri par l'IA | Claude Haiku note chaque avis de 0 à 100 et explique pourquoi en une phrase ; on garde 60 et plus |
| Exemple de mémoire | Claude Opus rédige un premier jet de mémoire technique pour le meilleur marché, sans inventer de faits : les informations propres à l'entreprise restent `[à compléter]` |
| Page prête | `/r/<adresse-unique>` : marchés, montant total, marchés encore ouverts, exemple de mémoire, formulaire d'essai |
| Suivi | L'admin affiche le message prêt à copier, le nombre de vues et les demandes d'essai ; Telegram vous prévient quand un prospect ouvre sa page ou demande un essai |

Les pages ne sont pas indexées par les moteurs de recherche, et leur adresse contient un suffixe aléatoire.

## Mise en ligne

```bash
cd site && npm install && npm run build && cd ..   # page d'accueil, servie à la racine du Worker
cd appels-offres
npm install
npx wrangler d1 create appels-offres   # copiez l'identifiant dans wrangler.toml (database_id)
npm run build
npx wrangler deploy
```

La page d'accueil (`../site`) est servie à `/`. Son formulaire envoie à `POST /essai` : les demandes apparaissent dans l'admin avec la page « site ».

Puis, dans Cloudflare → Workers & Pages → `appels-offres` → Settings → Variables and Secrets :

| Nom | Type | Valeur |
|---|---|---|
| `ANTHROPIC_API_KEY` | Secret | Clé API Claude (console.anthropic.com) |
| `ADMIN_PASSWORD` | Secret | Mot de passe de `/admin` (8 caractères min.) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Secret | Facultatif : alertes (vous pouvez reprendre ceux du bot de trading) |
| `PUBLIC_URL` | Variable | Adresse du Worker, ex. `https://appels-offres.xxx.workers.dev` |
| `CONTACT_EMAIL` | Variable | Votre adresse, affichée en bas des pages |
| `NOM_SERVICE` | Variable | Nom affiché en haut des pages |

Au premier lancement, le Worker charge environ 35 jours d'annonces (environ 300 à 400 par jour ouvré) :
comptez une à deux heures. Les rapports attendent la fin de ce chargement (indiqué dans `/admin`).

**Offre Cloudflare :** la lecture des annonces demande plus de 10 ms de calcul par minute. Prévoyez l'offre
Workers Paid (5 $/mois) : l'offre gratuite risque de couper la synchronisation.

## Coûts

- BOAMP : gratuit.
- Claude, par page de prospect : environ 0,10 à 0,20 $ (tri par Haiku : quelques millièmes ; mémoire par Opus : l'essentiel).
- Modèles réglables : variables `MODELE_TRI` (par défaut `claude-haiku-5-5`) et `MODELE_REDACTION` (par défaut `claude-opus-5-5`).

## Conseils pour remplir un prospect

- **Mots-clés larges** : « peinture, ravalement, façade, revêtement ». Les lots de peinture sont souvent cachés dans
  des marchés de réhabilitation : l'IA lit la description, pas seulement le titre.
- **Mots à exclure** pour retirer le bruit évident (« routier », « signalisation » pour un peintre en bâtiment).
- **Départements** : ceux où l'entreprise se déplace vraiment.
- Vérifiez toujours l'aperçu avant d'envoyer le lien. Si une page contient moins de 3 marchés, élargissez la zone
  ou les mots-clés et cliquez sur « Regénérer ».

## À faire ensuite (V2)

- Inscription en ligne et e-mail quotidien automatique pour les clients en essai.
  En attendant, les demandes d'essai arrivent dans `/admin` et sur Telegram : la page de remerciement promet
  une réponse sous 24 heures, à faire à la main.
- Espace client avec rédaction du mémoire à la demande et export Word.

## Design

Voir `DESIGN.md` et `design-system/veille-marches-publics/MASTER.md` (skill UI UX Pro Max). Police Plus Jakarta Sans sous licence OFL (`src/polices/LICENCE-OFL.txt`).

## Développement

```bash
npm test           # extraction BOAMP sur de vraies annonces, mots-clés, rendu des pages
npm run typecheck
npm run build
```

## Règles à respecter

- Prospection B2B par écrit : présentez-vous clairement et respectez immédiatement toute demande d'arrêt
  (la page le rappelle). Supprimez le prospect dans `/admin` s'il le demande.
- Les résumés et notes sont produits par une IA : la page invite à vérifier l'avis officiel avant de répondre.
