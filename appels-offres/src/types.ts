export interface Env {
  DB: D1Database;
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_BASE_URL?: string;  // uniquement pour les tests
  MODELE_TRI?: string;
  MODELE_REDACTION?: string;
  ADMIN_PASSWORD?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  PUBLIC_URL?: string;
  NOM_SERVICE?: string;          // nom affiché sur les pages (ex. « Veille Marchés »)
  CONTACT_EMAIL?: string;        // adresse affichée sur les pages
  JOURS_HISTORIQUE?: string;     // période des pages « marchés ratés » (30 par défaut)
  SYNC_PAGES?: string;           // pages BOAMP lues par minute (4 par défaut)
}

export interface Prospect {
  slug: string;
  entreprise: string;
  ville: string | null;
  metier: string;
  mots_cles: string;     // JSON
  exclusions: string;    // JSON
  departements: string;  // JSON
  types: string;         // JSON
  montant_max: number | null;
  contact: string | null;
  statut: "a_generer" | "pret" | "erreur";
  erreur: string | null;
  rapport: string | null;
  cree_le: string;
  genere_le: string | null;
  vues: number;
  derniere_vue: string | null;
}

export interface MarcheRetenu {
  idweb: string;
  objet: string;
  acheteur: string | null;
  departements: string;
  date_parution: string;
  date_limite: string | null;
  montant: number | null;
  url: string;
  score: number;
  raison: string;
  vigilance: string;
}

export interface Rapport {
  du: string;
  au: string;
  annonces_lues: number;        // annonces de la zone sur la période
  candidats: number;            // après filtre par mots-clés
  marches: MarcheRetenu[];      // retenus par l'IA (score >= 60), triés
  montant_total: number;        // somme des montants connus
  sans_montant: number;
  exemple: { idweb: string; objet: string; texte: string } | null;
}
