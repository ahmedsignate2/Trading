-- Base D1 (exécutée au premier lancement, idempotente)

-- Annonces du BOAMP (avis de marché uniquement)
CREATE TABLE IF NOT EXISTS avis (
  idweb TEXT PRIMARY KEY,
  objet TEXT NOT NULL,
  acheteur TEXT,
  departements TEXT,          -- ",38,69," pour une recherche par LIKE
  date_parution TEXT,         -- AAAA-MM-JJ
  date_limite TEXT,           -- ISO ou NULL
  type_marche TEXT,           -- ",TRAVAUX,SERVICES,"
  descripteurs TEXT,          -- libellés BOAMP séparés par " | "
  famille TEXT,               -- MAPA, FNS, JOUE...
  procedure TEXT,
  montant REAL,               -- estimation en euros, NULL si non publiée
  resume TEXT,                -- description tronquée
  url TEXT,
  recherche TEXT              -- texte en minuscules sans accents, pour les mots-clés
);
CREATE INDEX IF NOT EXISTS avis_parution ON avis(date_parution);

-- Prospects : une page « marchés ratés » chacun
CREATE TABLE IF NOT EXISTS prospects (
  slug TEXT PRIMARY KEY,      -- adresse publique non devinable
  entreprise TEXT NOT NULL,
  ville TEXT,
  metier TEXT NOT NULL,       -- description libre, lue par l'IA
  mots_cles TEXT NOT NULL,    -- JSON : ["peinture", "ravalement"]
  exclusions TEXT NOT NULL DEFAULT '[]',
  departements TEXT NOT NULL, -- JSON : ["69", "38"]
  types TEXT NOT NULL DEFAULT '[]', -- JSON : ["TRAVAUX"] (vide = tous)
  montant_max REAL,           -- taille de marché assumable (NULL = sans limite)
  contact TEXT,               -- e-mail ou profil LinkedIn (pour toi seulement)
  statut TEXT NOT NULL DEFAULT 'a_generer', -- a_generer, pret, erreur
  erreur TEXT,
  rapport TEXT,               -- JSON du rapport généré
  cree_le TEXT NOT NULL,
  genere_le TEXT,
  vues INTEGER NOT NULL DEFAULT 0,
  derniere_vue TEXT
);

-- Demandes d'essai envoyées depuis les pages
CREATE TABLE IF NOT EXISTS demandes (
  id INTEGER PRIMARY KEY,
  slug TEXT,
  email TEXT NOT NULL,
  message TEXT,
  cree_le TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS etat (cle TEXT PRIMARY KEY, valeur TEXT);
CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY, time TEXT, niveau TEXT, message TEXT);
