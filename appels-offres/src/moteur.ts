// Synchronisation du BOAMP et génération des rapports « marchés ratés ».
import SCHEMA from "../schema.sql";
import { Avis, normaliser, pageDuJour, PAGE } from "./boamp";
import { redigerExemple, trier } from "./ia";
import type { Env, MarcheRetenu, Prospect, Rapport } from "./types";

export const SCORE_MIN = 60;
const MAX_CANDIDATS = 120;

export const aujourdhui = () => new Date().toISOString().slice(0, 10);
export const decaler = (jour: string, n: number) =>
  new Date(Date.parse(jour + "T00:00:00Z") + n * 86400_000).toISOString().slice(0, 10);
export const joursHistorique = (env: Env) => Math.max(7, Math.min(90, parseInt(env.JOURS_HISTORIQUE ?? "30") || 30));

let schemaPret = false;
export async function initialiser(env: Env) {
  if (schemaPret) return;
  const ordres = SCHEMA.split(";").map(s => s.replace(/--.*$/gm, "").trim()).filter(Boolean);
  await env.DB.batch(ordres.map(s => env.DB.prepare(s)));
  schemaPret = true;
}

export async function lireEtat<T>(env: Env, cle: string): Promise<T | null> {
  const r = await env.DB.prepare("SELECT valeur FROM etat WHERE cle = ?").bind(cle).first<{ valeur: string }>();
  return r ? JSON.parse(r.valeur) as T : null;
}
export async function ecrireEtat(env: Env, cle: string, valeur: unknown) {
  await env.DB.prepare("INSERT OR REPLACE INTO etat (cle, valeur) VALUES (?, ?)").bind(cle, JSON.stringify(valeur)).run();
}
export async function journaliser(env: Env, niveau: string, message: string) {
  await env.DB.prepare("INSERT INTO journal (time, niveau, message) VALUES (?, ?, ?)")
    .bind(new Date().toISOString(), niveau, message.slice(0, 1000)).run();
  await env.DB.prepare("DELETE FROM journal WHERE id < (SELECT MAX(id) - 500 FROM journal)").run();
}

interface Curseur { jour: string; offset: number }

/**
 * Lit quelques pages d'annonces et avance un curseur jour par jour, depuis
 * (aujourd'hui - historique - 5 jours) jusqu'à aujourd'hui. Arrivé à aujourd'hui, il relit
 * le jour courant à chaque passage pour attraper les nouvelles publications.
 */
export async function synchroniser(env: Env): Promise<{ lues: number; curseur: Curseur }> {
  const fin = aujourdhui();
  const debut = decaler(fin, -(joursHistorique(env) + 5));
  let c = await lireEtat<Curseur>(env, "sync") ?? { jour: debut, offset: 0 };
  if (c.jour < debut) c = { jour: debut, offset: 0 };
  const pages = Math.max(1, Math.min(20, parseInt(env.SYNC_PAGES ?? "4") || 4));
  let lues = 0;
  for (let i = 0; i < pages; i++) {
    const { avis, bruts } = await pageDuJour(c.jour, c.offset);
    if (avis.length) await enregistrer(env, avis);
    lues += avis.length;
    if (bruts === PAGE) { c = { jour: c.jour, offset: c.offset + PAGE }; continue; }
    // Page incomplète : le jour est terminé (sauf aujourd'hui, qu'on garde ouvert).
    if (c.jour >= fin) { c = { jour: fin, offset: c.offset + bruts }; break; }
    c = { jour: decaler(c.jour, 1), offset: 0 };
  }
  await ecrireEtat(env, "sync", c);
  // On efface les annonces trop anciennes pour garder une base légère.
  await env.DB.prepare("DELETE FROM avis WHERE date_parution < ?").bind(decaler(debut, -10)).run();
  return { lues, curseur: c };
}

async function enregistrer(env: Env, avis: Avis[]) {
  const sql = `INSERT OR REPLACE INTO avis (idweb, objet, acheteur, departements, date_parution, date_limite,
    type_marche, descripteurs, famille, procedure, montant, resume, url, recherche)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  await env.DB.batch(avis.map(a => env.DB.prepare(sql).bind(
    a.idweb, a.objet, a.acheteur, a.departements, a.date_parution, a.date_limite, a.type_marche,
    a.descripteurs, a.famille, a.procedure, a.montant, a.resume, a.url, a.recherche)));
}

/** La base couvre-t-elle toute la période demandée ? */
export async function historiquePret(env: Env): Promise<boolean> {
  const c = await lireEtat<Curseur>(env, "sync");
  return !!c && c.jour >= aujourdhui();
}

/** Mots-clés en forme normalisée ; un mot-clé correspond au début d'un mot (« peinture » trouve « peintures »). */
export function correspond(recherche: string, motsCles: string[], exclusions: string[]): boolean {
  const texte = " " + recherche + " ";
  const trouve = (m: string) => { const n = normaliser(m); return n.length > 0 && texte.includes(" " + n); };
  return motsCles.some(trouve) && !exclusions.some(trouve);
}

/** Avis de la zone et de la période, filtrés par type, taille et mots-clés. */
export async function candidats(env: Env, p: Prospect, du: string, au: string) {
  const deps: string[] = JSON.parse(p.departements);
  const types: string[] = JSON.parse(p.types);
  const conditions = ["date_parution >= ?", "date_parution <= ?"];
  const params: unknown[] = [du, au];
  conditions.push("(" + deps.map(() => "departements LIKE ?").join(" OR ") + ")");
  params.push(...deps.map(d => `%,${d},%`));
  if (types.length) {
    conditions.push("(" + types.map(() => "type_marche LIKE ?").join(" OR ") + ")");
    params.push(...types.map(t => `%,${t},%`));
  }
  const rows = (await env.DB.prepare(`SELECT * FROM avis WHERE ${conditions.join(" AND ")} ORDER BY date_parution DESC`)
    .bind(...params).all<Avis>()).results;
  const mots: string[] = JSON.parse(p.mots_cles), excl: string[] = JSON.parse(p.exclusions);
  const retenus = rows.filter(a => correspond(a.recherche, mots, excl))
    .filter(a => !p.montant_max || a.montant == null || a.montant <= p.montant_max * 1.5);
  return { zone: rows.length, avis: retenus.slice(0, MAX_CANDIDATS) };
}

/** Construit le rapport d'un prospect : tri par l'IA, puis un exemple de mémoire sur le meilleur marché. */
export async function genererRapport(env: Env, p: Prospect): Promise<Rapport> {
  const au = aujourdhui(), du = decaler(au, -joursHistorique(env));
  const { zone, avis } = await candidats(env, p, du, au);
  const notes = avis.length ? await trier(env, p, avis) : [];
  const parId = new Map(avis.map(a => [a.idweb, a]));
  const marches: MarcheRetenu[] = notes.filter(n => n.score >= SCORE_MIN && parId.has(n.idweb))
    .map(n => {
      const a = parId.get(n.idweb)!;
      return {
        idweb: a.idweb, objet: a.objet, acheteur: a.acheteur, departements: a.departements,
        date_parution: a.date_parution, date_limite: a.date_limite, montant: a.montant, url: a.url,
        score: Math.round(n.score), raison: n.raison, vigilance: n.vigilance,
      };
    })
    .sort((x, y) => y.score - x.score || (y.montant ?? 0) - (x.montant ?? 0));

  let exemple: Rapport["exemple"] = null;
  if (marches.length) {
    const a = parId.get(marches[0].idweb)!;
    exemple = { idweb: a.idweb, objet: a.objet, texte: await redigerExemple(env, p, a) };
  }
  return {
    du, au, annonces_lues: zone, candidats: avis.length, marches, exemple,
    montant_total: marches.reduce((s, m) => s + (m.montant ?? 0), 0),
    sans_montant: marches.filter(m => m.montant == null).length,
  };
}

/** Génère au plus un rapport en attente (appelé chaque minute). */
export async function traiterFile(env: Env, notifier: (msg: string) => Promise<void>) {
  if (!(await historiquePret(env))) return;
  const p = await env.DB.prepare("SELECT * FROM prospects WHERE statut = 'a_generer' ORDER BY cree_le LIMIT 1").first<Prospect>();
  if (!p) return;
  try {
    const r = await genererRapport(env, p);
    await env.DB.prepare("UPDATE prospects SET statut = 'pret', rapport = ?, genere_le = ?, erreur = NULL WHERE slug = ?")
      .bind(JSON.stringify(r), new Date().toISOString(), p.slug).run();
    await journaliser(env, "info", `Rapport prêt pour ${p.entreprise} : ${r.marches.length} marchés`);
    await notifier(`📄 Rapport prêt : ${p.entreprise} — ${r.marches.length} marchés retenus sur ${r.candidats} candidats.`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await env.DB.prepare("UPDATE prospects SET statut = 'erreur', erreur = ? WHERE slug = ?").bind(msg, p.slug).run();
    await journaliser(env, "erreur", `${p.entreprise} : ${msg}`);
  }
}
