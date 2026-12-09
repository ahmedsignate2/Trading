// Pages HTML rendues côté serveur : page « marchés ratés » d'un prospect et espace d'administration.
import type { Env, MarcheRetenu, Prospect, Rapport } from "./types";

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export const euros = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ") + " €";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const dateLongue = (iso: string) => { const d = new Date(iso.slice(0, 10) + "T12:00:00Z"); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const deps = (s: string) => s.replace(/^,|,$/g, "").split(",").filter(Boolean).join(", ");
const nomService = (env: Env) => env.NOM_SERVICE || "Veille Marchés Publics";

/** Markdown très simple (titres, listes, gras, paragraphes) -> HTML échappé. */
export function markdown(md: string): string {
  const inline = (s: string) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]{2,80})\]/g, '<mark title="À compléter avec vos informations">[$1]</mark>');
  const out: string[] = [];
  let liste = false, para: string[] = [];
  const fermer = () => {
    if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; }
    if (liste) { out.push("</ul>"); liste = false; }
  };
  for (const ligne of md.split("\n")) {
    const l = ligne.trim();
    const titre = /^(#{1,4})\s+(.*)$/.exec(l);
    const puce = /^[-*•]\s+(.*)$/.exec(l) ?? /^\d+[.)]\s+(.*)$/.exec(l);
    if (!l) { fermer(); continue; }
    if (titre) { fermer(); const n = Math.min(4, titre[1].length + 1); out.push(`<h${n}>${inline(titre[2])}</h${n}>`); continue; }
    if (puce) {
      if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; }
      if (!liste) { out.push("<ul>"); liste = true; }
      out.push(`<li>${inline(puce[1])}</li>`); continue;
    }
    if (liste) { out.push("</ul>"); liste = false; }
    para.push(l);
  }
  fermer();
  return out.join("\n");
}

const CSS = `
:root{--bleu:#123c69;--bleu2:#1f5fa3;--vert:#1b7f4b;--orange:#b4560b;--gris:#5b6472;--fond:#f5f7fa;--bord:#e2e6ec}
*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d2430;background:var(--fond)}
a{color:var(--bleu2)}main{max-width:860px;margin:0 auto;padding:24px 18px 60px}
header.top{background:var(--bleu);color:#fff}header.top div{max-width:860px;margin:0 auto;padding:14px 18px;font-weight:600;letter-spacing:.2px}
.hero{background:#fff;border:1px solid var(--bord);border-radius:14px;padding:28px 24px;margin:22px 0}
.hero .pour{color:var(--gris);font-size:15px;margin:0 0 6px}.hero h1{font-size:30px;line-height:1.2;margin:0 0 10px;color:var(--bleu)}
.hero .total{font-size:20px;margin:0 0 12px}.hero .total b{color:var(--vert)}.hero .meta{color:var(--gris);font-size:14px;margin:0}
.ouverts{background:#e9f6ef;border:1px solid #bfe3cf;color:#145c37;border-radius:10px;padding:12px 14px;margin:14px 0 0;font-weight:600}
h2{font-size:22px;color:var(--bleu);margin:34px 0 12px}
.carte{background:#fff;border:1px solid var(--bord);border-radius:12px;padding:16px 18px;margin:0 0 12px}
.carte .l1{display:flex;gap:12px;align-items:flex-start}.score{flex:none;font-weight:700;font-size:14px;border-radius:8px;padding:4px 8px;background:#e8eef7;color:var(--bleu)}
.score.fort{background:#e3f4ea;color:var(--vert)}.carte h3{font-size:17px;margin:0;line-height:1.35}
.carte .infos{display:flex;flex-wrap:wrap;gap:6px 16px;color:var(--gris);font-size:14px;margin:8px 0}
.carte .infos b{color:#1d2430}.carte .raison{margin:6px 0 0}.carte .vigil{margin:6px 0 0;color:var(--orange);font-size:15px}
.ouvert{color:var(--vert);font-weight:600}.ferme{color:var(--gris)}
.memoire{background:#fff;border:1px solid var(--bord);border-radius:12px;padding:8px 24px 18px}
.memoire h2{font-size:20px;margin:22px 0 8px}.memoire h3{font-size:17px;margin:18px 0 6px;color:var(--bleu)}
mark{background:#fff3cd;padding:0 3px;border-radius:3px}
.note{color:var(--gris);font-size:14px}
.cta{background:var(--bleu);color:#fff;border-radius:14px;padding:26px 24px;margin:34px 0 0}
.cta h2{color:#fff;margin:0 0 8px}.cta p{margin:0 0 14px}
.cta form{display:grid;gap:10px;max-width:520px}.cta input,.cta textarea{font:inherit;padding:11px 12px;border-radius:8px;border:0;width:100%}
.cta button{font:inherit;font-weight:700;background:#f2b134;color:#1d2430;border:0;border-radius:8px;padding:12px 16px;cursor:pointer}
.piege{position:absolute;left:-5000px}
footer{color:var(--gris);font-size:13px;margin:30px 0 0;line-height:1.5}
table{width:100%;border-collapse:collapse;background:#fff;font-size:14px}th,td{border-bottom:1px solid var(--bord);padding:8px;text-align:left;vertical-align:top}
.adm label{display:block;font-size:14px;margin:8px 0 3px;font-weight:600}.adm input,.adm textarea,.adm select{font:inherit;width:100%;padding:8px;border:1px solid var(--bord);border-radius:6px}
.adm .grille{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.btn{font:inherit;font-size:14px;padding:7px 12px;border-radius:6px;border:1px solid var(--bleu2);background:#fff;color:var(--bleu2);cursor:pointer}
.btn.plein{background:var(--bleu2);color:#fff}.statut{font-weight:600}.pret{color:var(--vert)}.erreur{color:#b42318}.attente{color:var(--orange)}
textarea.msg{font-size:13px;height:110px}
@media(max-width:640px){.hero h1{font-size:25px}.adm .grille{grid-template-columns:1fr}table{font-size:13px}}
`;

function gabarit(env: Env, titre: string, corps: string, robots = "noindex,nofollow"): string {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="${robots}">
<title>${esc(titre)}</title><style>${CSS}</style></head><body>
<header class="top"><div>${esc(nomService(env))}</div></header><main>${corps}</main></body></html>`;
}

function carte(m: MarcheRetenu, au: string): string {
  const limite = m.date_limite ? m.date_limite.slice(0, 10) : null;
  const ouvert = limite && limite >= au;
  return `<article class="carte"><div class="l1"><span class="score${m.score >= 80 ? " fort" : ""}">${m.score}/100</span>
<h3>${esc(m.objet)}</h3></div>
<div class="infos"><span>Acheteur : <b>${esc(m.acheteur ?? "non précisé")}</b></span>
<span>Montant estimé : <b>${m.montant ? euros(m.montant) : "non publié"}</b></span>
<span>Publié le ${esc(dateLongue(m.date_parution))}</span>
${limite ? `<span class="${ouvert ? "ouvert" : "ferme"}">${ouvert ? "Encore ouvert : réponse avant le " : "Clôturé le "}${esc(dateLongue(limite))}</span>` : ""}</div>
<p class="raison">${esc(m.raison)}</p>${m.vigilance ? `<p class="vigil">⚠ ${esc(m.vigilance)}</p>` : ""}
<a href="${esc(m.url)}" target="_blank" rel="noopener">Voir l'avis officiel sur boamp.fr</a></article>`;
}

export function pageRapport(env: Env, p: Prospect, r: Rapport, action: string): string {
  const n = r.marches.length;
  const ouverts = r.marches.filter(m => m.date_limite && m.date_limite.slice(0, 10) >= r.au).length;
  const zone = (JSON.parse(p.departements) as string[]).join(", ");
  const contact = env.CONTACT_EMAIL ? `<a href="mailto:${esc(env.CONTACT_EMAIL)}">${esc(env.CONTACT_EMAIL)}</a>` : "";
  const corps = `
<section class="hero"><p class="pour">Préparé pour <b>${esc(p.entreprise)}</b>${p.ville ? `, ${esc(p.ville)}` : ""}</p>
<h1>${n === 0 ? "Aucun marché public trouvé pour vous" : `${n} marché${n > 1 ? "s" : ""} public${n > 1 ? "s" : ""} pour votre entreprise`}</h1>
${r.montant_total > 0 ? `<p class="total">Pour un total estimé de <b>${euros(r.montant_total)}</b>${r.sans_montant ? ` <span class="note">(et ${r.sans_montant} sans montant publié)</span>` : ""}</p>` : ""}
<p class="meta">Avis publiés au BOAMP du ${esc(dateLongue(r.du))} au ${esc(dateLongue(r.au))}, départements ${esc(zone)}.
Sur ${r.annonces_lues} annonces publiées dans votre zone, voici celles qui correspondent à votre métier.</p>
${ouverts ? `<p class="ouverts">${ouverts === 1 ? "1 de ces marchés est encore ouvert" : `${ouverts} de ces marchés sont encore ouverts`} : vous pouvez encore y répondre.</p>` : ""}
</section>
${n ? `<h2>Les marchés</h2>${r.marches.map(m => carte(m, r.au)).join("")}` : ""}
${r.exemple ? `<h2>Exemple : votre mémoire technique, déjà commencé</h2>
<p class="note">Pour le marché « ${esc(r.exemple.objet)} », voici le premier jet rédigé automatiquement.
Les <mark>[passages entre crochets]</mark> sont à compléter avec vos informations : vous relisez, vous ajustez, c'est prêt.</p>
<div class="memoire">${markdown(r.exemple.texte)}</div>` : ""}
<section class="cta" id="essai"><h2>Recevez ces marchés chaque matin</h2>
<p>Chaque jour, les nouveaux marchés de votre métier et de votre zone, triés et résumés, dans votre boîte mail.
Et un premier jet de mémoire technique pour ceux qui vous intéressent.</p>
<p><b>30 jours gratuits, sans engagement.</b></p>
<form method="post" action="${esc(action)}">
<input type="email" name="email" required maxlength="200" placeholder="Votre adresse e-mail" autocomplete="email">
<textarea name="message" maxlength="1000" rows="3" placeholder="Une précision ? (métiers, zone, taille de chantier…) — facultatif"></textarea>
<input class="piege" type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<button type="submit">Démarrer mon essai gratuit</button></form></section>
<footer>Source : avis de marché publiés au Bulletin officiel des annonces des marchés publics (BOAMP, données ouvertes de la DILA).
Le tri et les résumés sont faits automatiquement : vérifiez toujours l'avis officiel et le dossier de consultation avant de répondre.
${contact ? `<br>Contact : ${contact}.` : ""} Vous ne souhaitez plus être contacté ? Répondez simplement « stop » au message reçu.</footer>`;
  return gabarit(env, `${n} marchés publics pour ${p.entreprise}`, corps);
}

export function pageSimple(env: Env, titre: string, texte: string): string {
  return gabarit(env, titre, `<section class="hero"><h1>${esc(titre)}</h1><p>${esc(texte)}</p></section>`);
}

// ---------- Administration ----------

export function messageProspect(env: Env, p: Prospect, r: Rapport | null): string {
  const lien = `${(env.PUBLIC_URL ?? "").replace(/\/$/, "")}/r/${p.slug}`;
  if (!r || !r.marches.length) return "";
  const n = r.marches.length;
  const zone = (JSON.parse(p.departements) as string[]).join(", ");
  const total = r.montant_total > 0 ? `, pour environ ${euros(r.montant_total)} au total` : "";
  const jours = Math.round((Date.parse(r.au) - Date.parse(r.du)) / 86400_000);
  return `Bonjour,\n\nCes ${jours} derniers jours, ${n} marché${n > 1 ? "s" : ""} public${n > 1 ? "s" : ""} correspondant à votre activité ` +
    `${n > 1 ? "ont" : "a"} été publié${n > 1 ? "s" : ""} dans votre secteur (${zone})${total}. ` +
    `Je vous les ai listés ici : ${lien}\n\nSi vous voulez les recevoir chaque matin, l'essai est gratuit pendant 30 jours.\n\nBonne journée`;
}

export interface DonneesAdmin {
  prospects: Prospect[];
  demandes: { slug: string; email: string; message: string; cree_le: string }[];
  journal: { time: string; niveau: string; message: string }[];
  nbAvis: number;
  curseur: { jour: string; offset: number } | null;
  historiquePret: boolean;
  configManquante: string[];
}

export function pageAdmin(env: Env, d: DonneesAdmin): string {
  const lignes = d.prospects.map(p => {
    const r: Rapport | null = p.rapport ? JSON.parse(p.rapport) : null;
    const statut = p.statut === "pret" ? `<span class="statut pret">prêt</span>`
      : p.statut === "erreur" ? `<span class="statut erreur" title="${esc(p.erreur)}">erreur</span><br><small>${esc((p.erreur ?? "").slice(0, 140))}</small>`
      : `<span class="statut attente">${d.historiquePret ? "en cours" : "attend la base"}</span>`;
    const msg = messageProspect(env, p, r);
    return `<tr><td><b>${esc(p.entreprise)}</b><br><small>${esc(p.ville ?? "")} · dép. ${esc((JSON.parse(p.departements) as string[]).join(", "))}</small>
${p.contact ? `<br><small>${esc(p.contact)}</small>` : ""}</td>
<td>${statut}${r ? `<br>${r.marches.length} marchés · ${euros(r.montant_total)}<br><small>${r.candidats} candidats / ${r.annonces_lues} annonces</small>` : ""}</td>
<td>${p.vues}${p.derniere_vue ? `<br><small>${esc(p.derniere_vue.slice(0, 16).replace("T", " "))}</small>` : ""}</td>
<td>${r ? `<a href="/admin/apercu/${esc(p.slug)}" target="_blank">Aperçu</a><br>` : ""}
${msg ? `<textarea class="msg" readonly onclick="this.select()">${esc(msg)}</textarea>` : ""}
<form method="post" action="/admin/prospects/${esc(p.slug)}/regenerer" style="display:inline"><button class="btn">Regénérer</button></form>
<form method="post" action="/admin/prospects/${esc(p.slug)}/supprimer" style="display:inline" onsubmit="return confirm('Supprimer ce prospect ?')"><button class="btn">Supprimer</button></form></td></tr>`;
  }).join("");
  const demandes = d.demandes.map(x => `<tr><td>${esc(x.cree_le.slice(0, 16).replace("T", " "))}</td><td>${esc(x.email)}</td>
<td>${esc(x.slug)}</td><td>${esc(x.message)}</td></tr>`).join("");
  const journal = d.journal.map(j => `<tr><td>${esc(j.time.slice(0, 16).replace("T", " "))}</td><td>${esc(j.niveau)}</td><td>${esc(j.message)}</td></tr>`).join("");
  const corps = `<div class="adm">
${d.configManquante.length ? `<p class="ouverts" style="background:#fff3cd;border-color:#f0d78c;color:#7a5200">Configuration manquante : ${esc(d.configManquante.join(", "))}</p>` : ""}
<section class="hero"><h1>Prospects</h1>
<p class="meta">${d.nbAvis} annonces en base · synchronisation : ${d.curseur ? `jour ${esc(d.curseur.jour)} (${d.curseur.offset})` : "pas encore lancée"} ·
${d.historiquePret ? "historique complet ✔" : "historique en cours de chargement (les rapports attendent)"}</p></section>
<h2>Nouveau prospect</h2>
<form class="carte" method="post" action="/admin/prospects">
<div class="grille"><div><label>Entreprise *</label><input name="entreprise" required maxlength="120" placeholder="Peinture Martin"></div>
<div><label>Ville</label><input name="ville" maxlength="80" placeholder="Lyon"></div></div>
<label>Métier * <small>(en une phrase, l'IA s'en sert pour trier)</small></label>
<input name="metier" required maxlength="400" placeholder="Peinture intérieure et extérieure, ravalement de façades, revêtements de sols souples">
<div class="grille"><div><label>Mots-clés * <small>(séparés par des virgules)</small></label>
<input name="mots_cles" required maxlength="400" placeholder="peinture, ravalement, revêtement de sol, façade"></div>
<div><label>Mots à exclure</label><input name="exclusions" maxlength="400" placeholder="routier, signalisation"></div></div>
<div class="grille"><div><label>Départements * <small>(séparés par des virgules)</small></label>
<input name="departements" required maxlength="200" placeholder="69, 38, 01"></div>
<div><label>Montant maximum d'un marché (€)</label><input name="montant_max" type="number" min="0" step="1000" placeholder="300000"></div></div>
<div class="grille"><div><label>Types de marché</label><select name="types"><option value="TRAVAUX">Travaux</option>
<option value="SERVICES">Services</option><option value="FOURNITURES">Fournitures</option><option value="">Tous</option></select></div>
<div><label>Contact <small>(e-mail ou lien LinkedIn, pour vous seul)</small></label><input name="contact" maxlength="200"></div></div>
<p><button class="btn plein">Créer et générer la page</button></p></form>
<h2>Pages</h2><table><tr><th>Prospect</th><th>Rapport</th><th>Vues</th><th>Actions</th></tr>${lignes || `<tr><td colspan="4">Aucun prospect.</td></tr>`}</table>
<h2>Demandes d'essai</h2><table><tr><th>Date</th><th>E-mail</th><th>Page</th><th>Message</th></tr>${demandes || `<tr><td colspan="4">Aucune demande pour l'instant.</td></tr>`}</table>
<h2>Journal</h2><table>${journal || `<tr><td>Rien à signaler.</td></tr>`}</table></div>`;
  return gabarit(env, "Administration", corps);
}
