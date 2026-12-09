// Lecture des annonces du BOAMP (données ouvertes, sans clé) et extraction des champs utiles.
// API : https://boamp-datadila.opendatasoft.com (jeu de données « boamp »).

const API = "https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records";
export const PAGE = 50;

export interface Avis {
  idweb: string;
  objet: string;
  acheteur: string | null;
  departements: string;
  date_parution: string;
  date_limite: string | null;
  type_marche: string;
  descripteurs: string;
  famille: string | null;
  procedure: string | null;
  montant: number | null;
  resume: string | null;
  url: string;
  recherche: string;
}

/** Minuscules, sans accents ni ponctuation : sert aux recherches par mots-clés. */
export function normaliser(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
}

const asList = (v: unknown): string[] =>
  v == null ? [] : (Array.isArray(v) ? v : [v]).map(String).filter(Boolean);

/** Parcourt le JSON « donnees » et renvoie les valeurs dont le chemin vérifie le test. */
function collect(o: unknown, test: (path: string) => boolean, path = "", out: [string, unknown][] = []) {
  if (Array.isArray(o)) for (const v of o) collect(v, test, path, out);
  else if (o && typeof o === "object") {
    for (const [k, v] of Object.entries(o)) collect(v, test, path + "/" + k, out);
  } else if (test(path)) out.push([path, o]);
  return out;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/**
 * Montant estimé du marché. Les annonces suivent plusieurs schémas (eForms européen,
 * formulaire national simplifié, MAPA) : on prend le total du marché s'il existe,
 * sinon la somme des lots.
 */
export function extraireMontant(donnees: unknown): number | null {
  const vals = collect(donnees, p =>
    /EstimatedOverallContractAmount\/#text$/.test(p) || /\/valeurEstimee\/valeur$/.test(p) ||
    /\/estimationValeur\/valeur$/.test(p) || /\/montant(Estime)?\/(valeur|#text)$/i.test(p));
  const total = vals.filter(([p]) => !/ProcurementProjectLot|\/lots?\//.test(p)).map(([, v]) => num(v)).filter(n => n != null);
  if (total.length) return Math.max(...(total as number[]));
  const lots = vals.map(([, v]) => num(v)).filter(n => n != null) as number[];
  return lots.length ? lots.reduce((a, b) => a + b, 0) : null;
}

/** Description du besoin (premières phrases), pour que l'IA juge mieux que sur le seul titre. */
export function extraireResume(donnees: unknown, objet: string): string | null {
  const textes = collect(donnees, p =>
    /cbc:Description\/#text$/.test(p) || /cbc:Description$/.test(p) ||
    /\/objetComplet$/.test(p) || /\/description(Marche)?$/i.test(p) || /\/objet\/(objetComplet|description)$/.test(p))
    .map(([, v]) => String(v).trim())
    .filter(t => t.length > 20 && t !== objet);
  const uniques = [...new Set(textes)];
  if (!uniques.length) return null;
  const s = uniques.join(" — ");
  return s.length > 1200 ? s.slice(0, 1200) + "…" : s;
}

/** Transforme un enregistrement brut de l'API en ligne de la table « avis ». */
export function convertir(r: any): Avis | null {
  if (!r?.idweb || !r.objet) return null;
  let donnees: unknown = null;
  try { donnees = typeof r.donnees === "string" ? JSON.parse(r.donnees) : r.donnees; } catch { /* annonce sans détail */ }
  const deps = [...new Set([...asList(r.code_departement), ...asList(r.code_departement_prestation)])];
  const descripteurs = asList(r.descripteur_libelle).join(" | ");
  const resume = donnees ? extraireResume(donnees, r.objet) : null;
  return {
    idweb: String(r.idweb),
    objet: String(r.objet).trim(),
    acheteur: r.nomacheteur ?? null,
    departements: deps.length ? "," + deps.join(",") + "," : "",
    date_parution: String(r.dateparution ?? "").slice(0, 10),
    date_limite: r.datelimitereponse ?? null,
    type_marche: "," + asList(r.type_marche).join(",") + ",",
    descripteurs,
    famille: r.famille ?? null,
    procedure: r.procedure_libelle ?? null,
    montant: donnees ? extraireMontant(donnees) : null,
    resume,
    url: r.url_avis ?? `https://www.boamp.fr/pages/avis/?q=idweb:${r.idweb}`,
    recherche: normaliser([r.objet, descripteurs, resume ?? ""].join(" ")),
  };
}

/** Une page d'avis de marché publiés un jour donné, dans un ordre stable. */
export async function pageDuJour(jour: string, offset: number): Promise<{ avis: Avis[]; bruts: number }> {
  const q = new URLSearchParams({
    where: `nature='APPEL_OFFRE' and dateparution=date'${jour}'`,
    order_by: "idweb",
    limit: String(PAGE),
    offset: String(offset),
  });
  const res = await fetch(`${API}?${q}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`BOAMP ${res.status} : ${(await res.text()).slice(0, 200)}`);
  const data = await res.json() as { results: any[] };
  return { avis: data.results.map(convertir).filter((a): a is Avis => a !== null), bruts: data.results.length };
}
