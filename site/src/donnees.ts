// Contenus de la page. Les chiffres viennent des avis réellement publiés au BOAMP
// (données ouvertes de la DILA) entre le 4 novembre et le 9 décembre 2026 :
// 7 550 appels d'offres en 35 jours, dont 2 010 marchés de travaux.

export const SERVICE = "Veille Marchés Publics";

/** Informations légales fournies par l'éditeur. */
export const EDITEUR = {
  nom: "KALYX (Ahamed Signate), entrepreneur individuel",
  siren: "130 046 865",
  ape: "62.01Z",
  directeur: "Ahamed Signate",
  contact: "support@kalyxwallet.com",
};

export const HEBERGEUR = "Cloudflare, Inc. — 101 Townsend St, San Francisco, CA 94107, États-Unis — téléphone : +1 (888) 993-5273";

export const LIENS = [
  { href: "#fonctionnement", label: "Fonctionnement" },
  { href: "#exemple", label: "Exemple" },
  { href: "#memoire", label: "Mémoire technique" },
  { href: "#questions", label: "Questions" },
];

export const CHIFFRES = [
  { valeur: "1 500", label: "Appels d'offres par semaine au BOAMP" },
  { valeur: "400", label: "Marchés de travaux par semaine" },
  { valeur: "7 h", label: "Votre e-mail, chaque matin" },
];

/** Avis réels publiés au BOAMP ; le score est illustratif. */
export const EXEMPLE_MAIL = [
  {
    score: 92,
    objet: "Entretien, réparation des toitures du patrimoine immobilier communal",
    acheteur: "Mairie d'Auby",
    lieu: "Nord, Pas-de-Calais",
    montant: "480 000 €",
    limite: "4 janvier 2027",
    url: "https://www.boamp.fr/pages/avis/?q=idweb:26-118133",
  },
  {
    score: 81,
    objet: "Rénovation et mise en conformité PMR des menuiseries extérieures et des fermetures d'un EHPAD",
    acheteur: "Mairie de Prunelli di Fiumorbo",
    lieu: "Haute-Corse",
    montant: "180 942 €",
    limite: "20 janvier 2027",
    url: "https://www.boamp.fr/pages/avis/?q=idweb:26-118463",
  },
  {
    score: 74,
    objet: "Restructuration des locaux de la mairie",
    acheteur: "Ville de Bazoches-les-Gallerandes",
    lieu: "Loiret",
    montant: "425 000 €",
    limite: "15 janvier 2027",
    url: "https://www.boamp.fr/pages/avis/?q=idweb:26-117884",
  },
];

export const QUESTIONS = [
  {
    q: "D'où viennent les marchés ?",
    r: "Du BOAMP, le Bulletin officiel des annonces des marchés publics, dont la DILA publie les avis en données ouvertes. Chaque avis est lu en entier, pas seulement son titre.",
  },
  {
    q: "Comment sont choisis les marchés que je reçois ?",
    r: "Vous indiquez votre métier, vos départements et la taille de chantier que vous pouvez prendre. Chaque avis reçoit un score sur 100 ; vous ne recevez que ceux qui passent la barre, avec la raison en une phrase.",
  },
  {
    q: "Le mémoire technique est-il prêt à déposer ?",
    r: "Non. C'est un premier jet rédigé à partir de l'avis de l'acheteur. Les passages qui demandent vos informations (effectif, références, matériel) sont surlignés : vous complétez, relisez et déposez.",
  },
  {
    q: "Dois-je m'engager pour l'essai ?",
    r: "Non. L'essai dure 30 jours, sans carte bancaire. À la fin, vous décidez de continuer ou non.",
  },
  {
    q: "Faut-il vous appeler ?",
    r: "Non. Tout se fait par écrit : vous remplissez le formulaire, vous recevez vos e-mails, et vous répondez par e-mail si vous voulez changer vos critères.",
  },
];
