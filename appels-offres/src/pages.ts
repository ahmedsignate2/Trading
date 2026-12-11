// Pages HTML rendues côté serveur : page « marchés ratés » d'un prospect et espace d'administration.
// Design : voir design-system/veille-marches-publics/MASTER.md (généré avec le skill UI UX Pro Max).
import type { Env, MarcheRetenu, Prospect, Rapport } from "./types";

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export const euros = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ") + " €";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const dateLongue = (iso: string) => { const d = new Date(iso.slice(0, 10) + "T12:00:00Z"); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const dateCourte = (iso: string) => { const d = new Date(iso.slice(0, 10) + "T12:00:00Z"); return `${d.getUTCDate()} ${MOIS_COURTS[d.getUTCMonth()]}`; };
const joursEntre = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86400_000);
const listeDeps = (s: string) => s.replace(/^,|,$/g, "").split(",").filter(Boolean).join(", ");
const nomService = (env: Env) => env.NOM_SERVICE || "Veille Marchés Publics";
const pluriel = (n: number, un: string, plusieurs: string) => n > 1 ? plusieurs : un;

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

// ---------- Styles ----------
// Design system généré par le skill UI UX Pro Max : design-system/veille-marches-publics/MASTER.md
// (motif Hero + Features + CTA, style verre dépoli clair, bleu de confiance + orange d'action, Plus Jakarta Sans).

const POLICES = [400, 600, 700, 800].map(w =>
  `@font-face{font-family:"Plus Jakarta Sans";font-weight:${w};font-display:swap;src:url(/polices/plus-jakarta-sans-latin-${w}-normal.woff2) format("woff2")}`).join("\n");

const BASE = `${POLICES}
:root{--color-primary:#2563EB;--color-primary-fonce:#1D4ED8;--color-on-primary:#fff;--color-secondary:#3B82F6;
--color-accent:#EA580C;--color-accent-survol:#F26B1F;--color-on-accent:#000;--color-background:#F8FAFC;--color-foreground:#1E293B;
--color-card:#fff;--color-muted:#E9EFF8;--color-muted-foreground:#475569;--color-border:#E2E8F0;--color-destructive:#DC2626;--color-ring:#2563EB;
--color-succes:#15803D;--color-succes-fond:#DCFCE7;--color-alerte:#B45309;--color-alerte-fond:#FEF3C7;
--verre:rgba(255,255,255,.72);--verre-bord:rgba(255,255,255,.65);
--font-heading:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--font-body:var(--font-heading);
--space-xs:4px;--space-sm:8px;--space-md:16px;--space-lg:24px;--space-xl:32px;--space-2xl:48px;--space-3xl:64px;
--shadow-sm:0 1px 2px rgba(15,23,42,.05);--shadow-md:0 4px 6px rgba(15,23,42,.07),0 1px 3px rgba(15,23,42,.06);
--shadow-lg:0 10px 15px rgba(15,23,42,.08),0 4px 6px rgba(15,23,42,.05);--shadow-xl:0 20px 25px rgba(15,23,42,.1),0 8px 10px rgba(15,23,42,.04);
--rayon:12px;--duree:200ms;--courbe:cubic-bezier(.2,0,0,1)}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:80px}
body{margin:0;font:400 16px/1.6 var(--font-body);color:var(--color-foreground);background:var(--color-background)}
h1,h2,h3,h4{font-family:var(--font-heading);font-weight:800;line-height:1.15;letter-spacing:-.02em;margin:0;text-wrap:balance}
p{margin:0}a{color:var(--color-primary-fonce)}
:focus-visible{outline:3px solid var(--color-ring);outline-offset:2px;border-radius:6px}
.conteneur{width:min(1160px,100% - 2.5rem);margin-inline:auto}
.evitement{position:absolute;left:1rem;top:-4rem;z-index:50;background:var(--color-primary);color:#fff;padding:.7rem 1rem;border-radius:8px;font-weight:600}
.evitement:focus{top:1rem}
.visuellement-cache{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.ic{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.verre{background:var(--verre);border:1px solid var(--verre-bord);box-shadow:var(--shadow-lg),inset 0 0 0 1px rgba(226,232,240,.6);
-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);border-radius:16px}
.bouton{display:inline-flex;align-items:center;justify-content:center;gap:var(--space-sm);min-height:48px;padding:12px 24px;border-radius:8px;
font:600 1rem/1.2 var(--font-body);text-decoration:none;cursor:pointer;border:2px solid transparent;
transition:background-color var(--duree) var(--courbe),border-color var(--duree) var(--courbe),box-shadow var(--duree) var(--courbe),transform var(--duree) var(--courbe)}
.bouton:hover{transform:translateY(-1px)}
.bouton.action{background:var(--color-accent);color:var(--color-on-accent);box-shadow:0 6px 16px -6px rgba(234,88,12,.55)}
.bouton.action:hover{background:var(--color-accent-survol)}
.bouton.principal{background:var(--color-primary);color:var(--color-on-primary)}.bouton.principal:hover{background:var(--color-primary-fonce)}
.bouton.secondaire{background:transparent;color:var(--color-primary-fonce);border-color:var(--color-primary)}
.bouton.secondaire:hover{background:rgba(37,99,235,.08)}
.bouton .ic{transition:transform var(--duree) var(--courbe)}.bouton:hover .fleche{transform:translateX(3px)}
.bouton[aria-busy=true]{cursor:progress;opacity:.9}
/* Spinner d'envoi inspiré de Uiverse.io par mrhyddenn (licence MIT). */
.rond{width:18px;height:18px;border-radius:50%;border:3px solid rgba(0,0,0,.2);border-top-color:#000;animation:tourner .9s linear infinite}
@keyframes tourner{to{transform:rotate(360deg)}}
.marque{display:flex;align-items:center;gap:10px;font-weight:800;font-size:1.05rem;color:var(--color-foreground);text-decoration:none;letter-spacing:-.01em}
.logo{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--color-secondary),var(--color-primary-fonce));color:#fff}
.logo .ic{width:18px;height:18px}
.entete{position:sticky;top:0;z-index:30;background:rgba(248,250,252,.78);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);
border-bottom:1px solid rgba(226,232,240,.8)}
.entete .conteneur{display:flex;justify-content:space-between;align-items:center;gap:var(--space-md);min-height:64px}
.entete .droite{display:flex;align-items:center;gap:var(--space-md);color:var(--color-muted-foreground);font-size:.9rem}
.entete .bouton{min-height:44px;padding:10px 18px;font-size:.95rem;white-space:nowrap}
.marque{white-space:nowrap}
@media(max-width:400px){.marque{font-size:.92rem;gap:8px}.entete .bouton{padding:10px 14px}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}.bouton:hover,.bouton:hover .fleche{transform:none}.rond{animation-duration:2.4s}}`;

const CSS_RAPPORT = `
/* Fond : halos de couleur derrière le verre */
.fond{position:relative;isolation:isolate;overflow:hidden}
.fond::before,.fond::after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);opacity:.55;pointer-events:none}
.fond::before{width:620px;height:620px;left:-180px;top:-220px;background:radial-gradient(circle,#93C5FD,transparent 70%)}
.fond::after{width:520px;height:520px;right:-160px;top:80px;background:radial-gradient(circle,#FDBA74,transparent 70%);opacity:.45}

/* Hero */
.hero{padding:var(--space-3xl) 0 calc(var(--space-3xl) + 8px)}
.hero .conteneur{display:grid;gap:var(--space-2xl);align-items:center}
@media(min-width:1000px){.hero .conteneur{grid-template-columns:1.1fr .9fr}}
.pastille-haut{display:inline-flex;align-items:center;gap:var(--space-sm);padding:6px 14px;border-radius:999px;font-size:.9rem;font-weight:600;
color:var(--color-primary-fonce);background:rgba(37,99,235,.08);border:1px solid rgba(37,99,235,.18)}
.hero h1{font-size:clamp(2rem,1.2rem + 3.2vw,3.4rem);margin-top:var(--space-lg);max-width:18ch}
.hero h1 .chiffre{display:block;font-size:clamp(2.8rem,1.4rem + 6vw,5.6rem);letter-spacing:-.035em;line-height:1.02;color:var(--color-primary-fonce);
font-variant-numeric:tabular-nums;margin-bottom:6px}
.hero .contexte{font-size:1.125rem;color:var(--color-muted-foreground);max-width:52ch;margin-top:var(--space-lg)}
.ouverts{display:inline-flex;gap:10px;align-items:center;margin-top:var(--space-lg);padding:8px 14px;border-radius:10px;font-weight:600;
background:var(--color-succes-fond);color:var(--color-succes)}
.ouverts::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:currentColor;box-shadow:0 0 0 4px rgba(21,128,61,.18)}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:var(--space-xl)}
.precision{font-size:.875rem;color:var(--color-muted-foreground);margin-top:var(--space-md);max-width:60ch}
@media (prefers-reduced-motion:no-preference){.js .hero .apparait{animation:apparaitre .6s var(--courbe) both}.js .hero .vedette{animation-delay:.12s}}
@keyframes apparaitre{from{opacity:0;transform:translateY(12px)}}

/* Carte de marché */
.marche{display:flex;flex-direction:column;overflow:hidden}
.marche .haut{display:flex;justify-content:space-between;align-items:center;gap:var(--space-md);padding:var(--space-md) var(--space-lg) 0}
.etiquette{font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--color-muted-foreground)}
.score{display:inline-flex;align-items:baseline;gap:2px;font-weight:800;color:var(--color-primary-fonce);background:rgba(37,99,235,.1);border-radius:999px;padding:4px 12px;font-size:.95rem}
.score small{font-weight:600;font-size:.75rem;color:var(--color-muted-foreground)}
.marche .corps{padding:var(--space-md) var(--space-lg) var(--space-lg);display:grid;gap:var(--space-md);flex:1;align-content:start}
.marche h3,.titre-marche{font-size:1.125rem;font-weight:700;line-height:1.35;letter-spacing:-.01em}
.infos{display:grid;gap:10px;margin:0;font-size:.95rem}
.infos div{display:grid;grid-template-columns:20px 1fr;gap:10px;align-items:start}
.infos .ic{color:var(--color-muted-foreground);width:18px;height:18px;margin-top:3px}
.infos dt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.infos dd{margin:0;overflow-wrap:anywhere}
.etat{font-weight:600}.etat.ouvert{color:var(--color-succes)}.etat.clos{color:var(--color-muted-foreground)}
.pourquoi{background:rgba(233,239,248,.7);border-radius:10px;padding:10px 14px;font-size:.95rem}
.attention{display:flex;gap:10px;align-items:flex-start;background:var(--color-alerte-fond);color:var(--color-alerte);border-radius:10px;padding:10px 14px;font-weight:600;font-size:.92rem}
.attention .ic{width:18px;height:18px;margin-top:2px}
.marche .pied{display:flex;justify-content:space-between;align-items:center;gap:var(--space-md);border-top:1px solid var(--color-border);padding:6px 10px 6px var(--space-lg)}
.marche .pied small{color:var(--color-muted-foreground)}
.lien-avis{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;font-weight:600;text-decoration:none;border-radius:8px;cursor:pointer;
transition:background-color var(--duree) var(--courbe)}
.lien-avis .ic{width:16px;height:16px}.lien-avis:hover{background:rgba(37,99,235,.08)}
.vedette .marche{box-shadow:var(--shadow-xl),inset 0 0 0 1px rgba(226,232,240,.6)}

/* Sections */
section.bloc{padding:var(--space-3xl) 0}
.titre-section{max-width:60ch}
.surtitre{font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--color-primary)}
.bloc h2{font-size:clamp(1.75rem,1.2rem + 1.8vw,2.5rem);margin-top:var(--space-sm)}
.bloc .intro{font-size:1.0625rem;color:var(--color-muted-foreground);margin-top:12px}
.grille{display:grid;gap:var(--space-lg);margin-top:var(--space-xl)}
@media(min-width:760px){.grille{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1100px){.grille.trois{grid-template-columns:repeat(3,1fr)}}
.teinte{background:linear-gradient(180deg,rgba(233,239,248,.6),rgba(248,250,252,0))}
.suite{margin-top:var(--space-lg)}.suite summary{list-style:none;width:fit-content}.suite summary::-webkit-details-marker{display:none}
.suite[open] summary{display:none}

/* Fonctionnement */
.atout{padding:var(--space-lg);display:grid;gap:12px;align-content:start}
.atout .icone{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:rgba(37,99,235,.1);color:var(--color-primary-fonce)}
.atout h3{font-size:1.125rem;font-weight:700;letter-spacing:-.01em}.atout p{color:var(--color-muted-foreground)}
.matin{display:grid;gap:var(--space-xl);align-items:center;margin-top:var(--space-2xl)}
@media(min-width:1000px){.matin{grid-template-columns:.9fr 1.1fr}}
.matin h3{font-size:1.375rem}.matin p{color:var(--color-muted-foreground);margin-top:12px}
.mail{overflow:hidden;font-size:.95rem}
.mail .entetes{padding:var(--space-md) var(--space-lg);border-bottom:1px solid var(--color-border);display:grid;gap:2px}
.mail .entetes span{color:var(--color-muted-foreground);font-size:.875rem}.mail .entetes b{font-size:1.05rem}
.mail ul{list-style:none;margin:0;padding:4px var(--space-lg) var(--space-md)}
.mail li{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;padding:12px 0;border-bottom:1px solid var(--color-border)}
.mail li:last-child{border:0}
.mail .note{grid-row:span 2;font-weight:800;background:var(--color-succes-fond);color:var(--color-succes);border-radius:8px;padding:6px 8px;align-self:start;font-size:.9rem}
.mail li small{color:var(--color-muted-foreground)}

/* Marchés clôturés */
.rates{list-style:none;padding:0;margin:var(--space-xl) 0 0;overflow:hidden}
.rates li{display:grid;gap:4px var(--space-lg);padding:var(--space-md) var(--space-lg);border-bottom:1px solid var(--color-border)}
.rates li:last-child{border:0}
@media(min-width:760px){.rates li{grid-template-columns:1fr 10rem 9rem;align-items:center}}
.rates .objet{font-weight:600}.rates .objet small{display:block;font-weight:400;color:var(--color-muted-foreground);margin-top:2px}
.rates .montant{font-weight:800;font-variant-numeric:tabular-nums}.rates .clos{color:var(--color-muted-foreground);font-size:.92rem}
.rates a{color:var(--color-foreground);text-decoration-color:rgba(37,99,235,.4);text-underline-offset:3px}
.rates a:hover{color:var(--color-primary-fonce)}

/* Mémoire */
.memoire-zone{display:grid;gap:var(--space-2xl);align-items:start}
@media(min-width:1000px){.memoire-zone{grid-template-columns:.8fr 1.2fr}.memoire-zone .explication{position:sticky;top:96px}}
.coches{margin:var(--space-lg) 0 0;padding:0;list-style:none;display:grid;gap:14px}
.coches li{display:grid;grid-template-columns:28px 1fr;gap:12px;align-items:start}
.coche{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--color-succes-fond);color:var(--color-succes)}
.coche .ic{width:16px;height:16px;stroke-width:3}
mark{background:#FEF08A;color:var(--color-foreground);padding:0 .2em;border-radius:4px}
.feuille{background:var(--color-card);border:1px solid var(--color-border);border-radius:16px;box-shadow:var(--shadow-xl);padding:clamp(20px,4vw,40px);position:relative}
.feuille .titre-doc{border-bottom:1px solid var(--color-border);padding-bottom:var(--space-md);margin-bottom:4px}
.feuille .titre-doc p{color:var(--color-muted-foreground);font-size:.875rem;display:flex;gap:8px;align-items:center}
.feuille .titre-doc p .ic{width:16px;height:16px}
.feuille .titre-doc h3{font-size:1.375rem;margin-top:6px}
.feuille h3{font-size:1.25rem;margin:var(--space-lg) 0 8px}.feuille h4{font-size:1.05rem;font-weight:700;margin:var(--space-md) 0 6px}
.feuille p,.feuille li{max-width:70ch}.feuille p{margin:10px 0}.feuille ul{padding-left:1.2rem}
.feuille.replie .contenu{max-height:560px;overflow:hidden}
.feuille .voile{display:none}
.feuille.replie .voile{display:block;position:absolute;left:1px;right:1px;bottom:88px;height:160px;pointer-events:none;background:linear-gradient(rgba(255,255,255,0),#fff)}
.feuille .deplier{display:none;margin-top:var(--space-md)}.feuille.js .deplier{display:inline-flex}.feuille .deplier[hidden]{display:none}

/* Appel à l'action final */
.essai{padding:var(--space-3xl) 0}
.essai .bandeau{position:relative;isolation:isolate;overflow:hidden;border-radius:24px;padding:clamp(28px,5vw,56px);color:#fff;
background:linear-gradient(135deg,#1E40AF,var(--color-primary) 55%,#3B82F6);display:grid;gap:var(--space-xl);align-items:center}
.essai .bandeau::after{content:"";position:absolute;z-index:-1;width:420px;height:420px;right:-120px;bottom:-200px;border-radius:50%;background:radial-gradient(circle,rgba(253,186,116,.55),transparent 70%);filter:blur(30px)}
@media(min-width:1000px){.essai .bandeau{grid-template-columns:1fr 1fr}}
.essai h2{font-size:clamp(1.875rem,1.2rem + 2.2vw,2.75rem);color:#fff}
.essai .intro{color:#DBEAFE;font-size:1.0625rem;margin-top:12px}
.promesses{list-style:none;padding:0;margin:var(--space-lg) 0 0;display:grid;gap:12px;font-weight:600}
.promesses li{display:flex;gap:12px;align-items:center}
.promesses .coche{background:rgba(255,255,255,.18);color:#fff}
.formulaire{color:var(--color-foreground);background:rgba(255,255,255,.94);border:1px solid rgba(255,255,255,.7);border-radius:16px;
padding:clamp(20px,4vw,32px);display:grid;gap:var(--space-md);box-shadow:var(--shadow-xl)}
.formulaire .bouton{width:100%;min-height:52px}.formulaire .mention{font-size:.85rem;color:var(--color-muted-foreground)}
.piege{position:absolute;left:-5000px}
/* Étiquette posée sur le cadre, inspirée de Uiverse.io par kamehame-ha (licence MIT). */
.cadre{display:grid}
.cadre>label{justify-self:start;position:relative;top:10px;margin-left:12px;padding:0 6px;background:#fff;font-weight:600;font-size:.875rem;color:var(--color-foreground);z-index:1;border-radius:4px}
.cadre>label span{font-weight:400;color:var(--color-muted-foreground)}
.cadre input,.cadre textarea{font:inherit;font-size:16px;padding:14px 16px 12px;border:1px solid #CBD5E1;border-radius:8px;width:100%;background:#fff;color:var(--color-foreground);
transition:border-color var(--duree) var(--courbe),box-shadow var(--duree) var(--courbe)}
.cadre input:focus,.cadre textarea:focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px rgba(37,99,235,.2)}
.cadre:focus-within>label{color:var(--color-primary-fonce)}
.cadre textarea{resize:vertical}

footer.pied-page{border-top:1px solid var(--color-border);padding:var(--space-xl) 0 var(--space-2xl);font-size:.875rem;color:var(--color-muted-foreground)}
footer.pied-page .conteneur{display:grid;gap:12px;max-width:900px;margin-left:max(1.25rem,calc((100% - 1160px)/2))}
@media(max-width:640px){.entete .date{display:none}.actions .bouton{flex:1 1 100%}.hero{padding-top:var(--space-2xl)}}
`;

const icone = (corps: string, classe = "") => `<svg class="ic${classe ? " " + classe : ""}" viewBox="0 0 24 24" aria-hidden="true">${corps}</svg>`;
// Icônes Lucide (licence ISC)
const IC = {
  coche: icone('<path d="M20 6 9 17l-5-5"/>'),
  fleche: icone('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', "fleche"),
  acheteur: icone('<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 9 5H3z"/>'),
  euro: icone('<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>'),
  horloge: icone('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  lieu: icone('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  externe: icone('<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
  alerte: icone('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'),
  loupe: icone('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  cible: icone('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  mail: icone('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
  document: icone('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>'),
};
const COCHE = `<span class="coche">${IC.coche}</span>`;
const LOGO = `<span class="logo">${IC.loupe}</span>`;
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2563EB"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="14.5" cy="14.5" r="6.5"/><path d="m24 24-4.6-4.6"/></g></svg>`;

function gabarit(env: Env, titre: string, css: string, corps: string, script = "", description = ""): string {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#F8FAFC"><title>${esc(titre)}</title>
${description ? `<meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website">` : ""}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(FAVICON)}">
<link rel="preload" href="/polices/plus-jakarta-sans-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/polices/plus-jakarta-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${BASE}${css}</style></head><body><a class="evitement" href="#contenu">Aller au contenu</a>${corps}${script ? `<script>${script}</script>` : ""}</body></html>`;
}

const barreHaut = (env: Env, droite = "") => `<header class="entete"><div class="conteneur">
<span class="marque">${LOGO}<span>${esc(nomService(env))}</span></span><div class="droite">${droite}</div></div></header>`;

// ---------- Page « marchés ratés » ----------

function carteMarche(m: MarcheRetenu, aujourdhui: string, enTete = false): string {
  const limite = m.date_limite ? m.date_limite.slice(0, 10) : null;
  const ouvert = !!limite && limite >= aujourdhui;
  const reste = limite ? joursEntre(aujourdhui, limite) : 0;
  const etat = !limite ? `<span class="etat clos">Date limite non précisée</span>`
    : ouvert ? `<span class="etat ouvert">Avant le ${esc(dateLongue(limite))}${reste <= 1 ? " (dernier jour)" : ` · ${reste} jours restants`}</span>`
    : `<span class="etat clos">Clôturé le ${esc(dateLongue(limite))}</span>`;
  const deps = listeDeps(m.departements);
  return `<article class="marche verre"><div class="haut"><span class="etiquette">Marché public</span><span class="score" title="Correspondance avec votre activité">${m.score}<small>/100</small></span></div>
<div class="corps">${enTete ? `<p class="titre-marche">${esc(m.objet)}</p>` : `<h3>${esc(m.objet)}</h3>`}
<dl class="infos"><div>${IC.acheteur}<dt>Acheteur</dt><dd>${esc(m.acheteur ?? "Non précisé")}</dd></div>
<div>${IC.euro}<dt>Montant estimé</dt><dd>${m.montant ? `<b>${euros(m.montant)}</b>` : "Montant non publié"}</dd></div>
<div>${IC.horloge}<dt>Réponse</dt><dd>${etat}</dd></div>
<div>${IC.lieu}<dt>Lieu</dt><dd>Département${deps.includes(",") ? "s" : ""} ${esc(deps)}</dd></div></dl>
<p class="pourquoi">${esc(m.raison)}</p>${m.vigilance ? `<p class="attention">${IC.alerte}<span>À vérifier : ${esc(m.vigilance)}</span></p>` : ""}</div>
<div class="pied"><small>Publié le ${esc(dateLongue(m.date_parution))}</small>
<a class="lien-avis" href="${esc(m.url)}" target="_blank" rel="noopener">Avis officiel ${IC.externe}<span class="visuellement-cache"> : ${esc(m.objet)}</span></a></div></article>`;
}

const SCRIPT_RAPPORT = `
document.body.classList.add('js');
// Mémoire : replié s'il est long, avec un bouton pour tout lire.
var f=document.querySelector('.feuille');
if(f){f.classList.add('js');var c=f.querySelector('.contenu'),b=f.querySelector('.deplier');
if(c.scrollHeight>760){f.classList.add('replie');b.setAttribute('aria-expanded','false');}else{b.hidden=true;}
b.addEventListener('click',function(){var r=f.classList.toggle('replie');b.setAttribute('aria-expanded',String(!r));b.textContent=r?'Lire tout le mémoire':'Replier le mémoire';});}
// Envoi : spinner dans le bouton, pas de double envoi.
var fo=document.querySelector('.formulaire');
if(fo){fo.addEventListener('submit',function(ev){var bt=fo.querySelector('button[type=submit]');
if(bt.getAttribute('aria-busy')==='true'){ev.preventDefault();return;}
bt.setAttribute('aria-busy','true');bt.innerHTML='<span class="rond" aria-hidden="true"></span> Envoi en cours…';});}
`;

export function pageRapport(env: Env, p: Prospect, r: Rapport, action: string, maintenant = new Date().toISOString()): string {
  const aujourdhui = maintenant.slice(0, 10);
  const n = r.marches.length;
  const estOuvert = (m: MarcheRetenu) => !!m.date_limite && m.date_limite.slice(0, 10) >= aujourdhui;
  const ouverts = r.marches.filter(estOuvert).sort((a, b) => (a.date_limite! < b.date_limite! ? -1 : 1));
  const clos = r.marches.filter(m => !estOuvert(m));
  const zone = (JSON.parse(p.departements) as string[]).join(", ");
  const jours = joursEntre(r.du, r.au);
  const vedette = ouverts[0] ?? r.marches[0];

  // Titre : le montant si on le connaît, sinon le nombre de marchés.
  const chiffre = n === 0 ? "Aucun marché" : r.montant_total > 0 ? euros(r.montant_total) : `${n} marché${n > 1 ? "s" : ""}`;
  const suite = n === 0 ? `public trouvé pour vous en ${jours} jours`
    : r.montant_total > 0 ? `de marchés publics pour vous en ${jours} jours`
    : `${pluriel(n, "public", "publics")} pour vous en ${jours} jours`;

  const hero = `<section class="hero fond"><div class="conteneur"><div class="apparait">
<span class="pastille-haut">Pour ${esc(p.entreprise)}${p.ville ? `, ${esc(p.ville)}` : ""}</span>
<h1><span class="chiffre">${esc(chiffre)}</span> ${esc(suite)}</h1>
<p class="contexte">${n ? `${n} ${pluriel(n, "marché retenu", "marchés retenus")} parmi les ${r.annonces_lues} avis publiés au BOAMP dans vos départements (${esc(zone)}).` : `Nous avons lu les ${r.annonces_lues} avis publiés au BOAMP dans vos départements (${esc(zone)}) : aucun ne correspondait à votre métier.`}</p>
${ouverts.length ? `<p class="ouverts">${ouverts.length === 1 ? "Un de ces marchés est encore ouvert : vous pouvez y répondre." : `${ouverts.length} de ces marchés sont encore ouverts : vous pouvez y répondre.`}</p>` : ""}
<div class="actions"><a class="bouton action" href="#essai">Recevoir mes marchés chaque matin ${IC.fleche}</a>
${n ? `<a class="bouton secondaire" href="#marches">Voir les ${n} marchés</a>` : ""}</div>
<p class="precision">Avis du ${esc(dateLongue(r.du))} au ${esc(dateLongue(r.au))}.${r.sans_montant && r.montant_total > 0 ? ` Le total ne compte que les montants publiés : ${r.sans_montant} ${pluriel(r.sans_montant, "marché n'en indique", "marchés n'en indiquent")} pas.` : ""}</p></div>
${vedette ? `<div class="vedette apparait" aria-label="Le marché le plus proche de votre activité">${carteMarche(vedette, aujourdhui, true)}</div>` : ""}
</div></section>`;

  const sectionOuverts = ouverts.length ? `<section class="bloc teinte" id="marches"><div class="conteneur">
<div class="titre-section"><p class="surtitre">À saisir maintenant</p><h2>${ouverts.length === 1 ? "Encore ouvert : vous pouvez répondre" : `${ouverts.length} marchés encore ouverts`}</h2>
<p class="intro">Classés par date limite. Le score indique à quel point le marché correspond à votre métier, à votre zone et à votre taille.</p></div>
<div class="grille trois">${ouverts.slice(0, 6).map(m => carteMarche(m, aujourdhui)).join("")}</div>
${ouverts.length > 6 ? `<details class="suite"><summary class="bouton secondaire">Voir les ${ouverts.length - 6} autres marchés ouverts</summary>
<div class="grille trois">${ouverts.slice(6).map(m => carteMarche(m, aujourdhui)).join("")}</div></details>` : ""}</div></section>` : "";

  const apercuMail = (ouverts.length ? ouverts : r.marches).slice(0, 3);
  const sectionFonctionnement = `<section class="bloc fond"><div class="conteneur">
<div class="titre-section"><p class="surtitre">Comment ça marche</p><h2>Chaque matin, vos marchés dans votre boîte mail</h2></div>
<div class="grille trois">
<div class="atout verre"><span class="icone">${IC.loupe}</span><h3>Tous les nouveaux avis, chaque nuit</h3><p>Le BOAMP et les marchés européens publiés en France, lus en entier.</p></div>
<div class="atout verre"><span class="icone">${IC.cible}</span><h3>Triés pour votre entreprise</h3><p>Votre métier, vos départements, la taille de chantier que vous pouvez prendre.</p></div>
<div class="atout verre"><span class="icone">${IC.mail}</span><h3>Un e-mail à 7 h</h3><p>Deux minutes de lecture. Pour les marchés qui vous intéressent, le mémoire est préparé.</p></div></div>
${apercuMail.length ? `<div class="matin"><div><h3>À quoi ressemble l'e-mail</h3><p>Voici celui que vous auriez reçu, avec vos marchés.</p></div>
<div class="mail verre" aria-label="Exemple d'e-mail du matin"><div class="entetes"><span>De : ${esc(nomService(env))}</span>
<b>${apercuMail.length} ${pluriel(apercuMail.length, "marché", "marchés")} pour ${esc(p.entreprise)} ce matin</b></div>
<ul>${apercuMail.map(m => `<li><span class="note">${m.score}</span><b>${esc(m.objet.length > 90 ? m.objet.slice(0, 88) + "…" : m.objet)}</b>
<small>${esc(m.acheteur ?? "")}${m.montant ? ` · ${euros(m.montant)}` : ""}${m.date_limite ? ` · avant le ${esc(dateCourte(m.date_limite))}` : ""}</small></li>`).join("")}</ul></div></div>` : ""}
</div></section>`;

  const sectionClos = clos.length ? `<section class="bloc"${ouverts.length ? "" : ` id="marches"`}><div class="conteneur">
<div class="titre-section"><p class="surtitre">Déjà passés</p><h2>${clos.length === 1 ? "Le marché déjà clôturé" : `Les ${clos.length} marchés déjà clôturés`}</h2>
<p class="intro">Ceux-là sont passés : ils montrent ce que vous recevriez chaque semaine.</p></div>
<ul class="rates verre">${clos.map(m => `<li><span class="objet"><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.objet)}</a>
<small>${esc(m.acheteur ?? "Acheteur non précisé")} · dép. ${esc(listeDeps(m.departements))} · ${m.score}/100</small></span>
<span class="montant">${m.montant ? euros(m.montant) : "Montant non publié"}</span>
<span class="clos">${m.date_limite ? `Clôturé le ${esc(dateCourte(m.date_limite))}` : "Date non précisée"}</span></li>`).join("")}</ul></div></section>` : "";

  const sectionMemoire = r.exemple ? `<section class="bloc teinte"><div class="conteneur memoire-zone">
<div class="explication"><p class="surtitre">Mémoire technique</p><h2>Votre mémoire, déjà commencé</h2>
<p class="intro">Pour « ${esc(r.exemple.objet)} », voici le premier jet rédigé à partir de l'avis de l'acheteur.</p>
<ul class="coches"><li>${COCHE}<span>Il reprend les besoins de l'acheteur avec ses propres mots.</span></li>
<li>${COCHE}<span>Les passages <mark>[surlignés]</mark> sont à compléter avec vos informations : effectif, références, matériel.</span></li>
<li>${COCHE}<span>Vous relisez, vous ajustez, vous déposez : quelques heures au lieu de plusieurs jours.</span></li></ul></div>
<article class="feuille"><div class="titre-doc"><p>${IC.document} Mémoire technique · candidat : ${esc(p.entreprise)}</p><h3>${esc(r.exemple.objet)}</h3></div>
<div class="contenu">${markdown(r.exemple.texte)}</div><div class="voile" aria-hidden="true"></div>
<button type="button" class="bouton principal deplier">Lire tout le mémoire</button></article></div></section>` : "";

  const contact = env.CONTACT_EMAIL ? `<a href="mailto:${esc(env.CONTACT_EMAIL)}">${esc(env.CONTACT_EMAIL)}</a>` : "";
  const sectionEssai = `<section class="essai" id="essai"><div class="conteneur"><div class="bandeau">
<div><h2>Essayez 30 jours, gratuitement</h2><p class="intro">Vos marchés publics chaque matin, triés pour votre entreprise.</p>
<ul class="promesses"><li>${COCHE}Sans engagement</li><li>${COCHE}Sans carte bancaire</li><li>${COCHE}Un premier mémoire offert</li></ul></div>
<form class="formulaire" method="post" action="${esc(action)}">
<div class="cadre"><label for="essai-email">Votre adresse e-mail</label><input id="essai-email" type="email" name="email" required maxlength="200" autocomplete="email" inputmode="email"></div>
<div class="cadre"><label for="essai-message">Une précision ? <span>(facultatif)</span></label><textarea id="essai-message" name="message" maxlength="1000" rows="3" placeholder="Métiers, départements, taille de chantier…"></textarea></div>
<label class="piege" aria-hidden="true">Ne pas remplir<input type="text" name="site" tabindex="-1" autocomplete="off"></label>
<button class="bouton action" type="submit">Démarrer mon essai gratuit ${IC.fleche}</button>
<p class="mention">Votre adresse sert uniquement à vous envoyer les marchés. Désinscription en un clic.</p></form></div></div></section>`;

  const pied = `<footer class="pied-page"><div class="conteneur">
<p>Source : avis publiés au Bulletin officiel des annonces des marchés publics (BOAMP), données ouvertes de la DILA.
Le tri, les scores et les textes sont produits automatiquement : vérifiez toujours l'avis officiel et le dossier de consultation avant de répondre.</p>
<p>${contact ? `Contact : ${contact}. ` : ""}Vous ne souhaitez plus être contacté ? Répondez « stop » au message reçu. <a href="/mentions-legales">Mentions légales et données personnelles</a>.</p></div></footer>`;

  return gabarit(env, n ? `${n} ${pluriel(n, "marché public", "marchés publics")} pour ${p.entreprise}` : `Marchés publics pour ${p.entreprise}`, CSS_RAPPORT,
    barreHaut(env, `<span class="date">Rapport du ${esc(dateLongue(r.au))}</span><a class="bouton action" href="#essai">Essai gratuit</a>`) +
    `<main id="contenu">${hero}${sectionOuverts}${sectionFonctionnement}${sectionClos}${sectionMemoire}${sectionEssai}</main>${pied}`, SCRIPT_RAPPORT,
    n ? `${chiffre} ${suite}, dans vos départements (${zone}). Liste, dates limites et exemple de mémoire technique.` : "");
}

export function pageSimple(env: Env, titre: string, texte: string): string {
  return gabarit(env, titre, CSS_RAPPORT, barreHaut(env) +
    `<main id="contenu"><section class="hero fond"><div class="conteneur"><div><h1>${esc(titre)}</h1>
<p class="contexte">${esc(texte)}</p></div></div></section></main>`);
}

// ---------- Administration ----------

export function messageProspect(env: Env, p: Prospect, r: Rapport | null): string {
  const lien = `${(env.PUBLIC_URL ?? "").replace(/\/$/, "")}/r/${p.slug}`;
  if (!r || !r.marches.length) return "";
  const n = r.marches.length;
  const zone = (JSON.parse(p.departements) as string[]).join(", ");
  const total = r.montant_total > 0 ? `, pour environ ${euros(r.montant_total)} au total` : "";
  const jours = joursEntre(r.du, r.au);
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

const CSS_ADMIN = `
body{font-size:15px}
main{padding:var(--space-lg) 0 var(--space-3xl)}
.alerte{display:flex;gap:10px;align-items:center;background:var(--color-alerte-fond);color:var(--color-alerte);border-radius:10px;padding:12px 16px;font-weight:600;margin-bottom:var(--space-md)}
.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.chiffres div{background:var(--color-card);border:1px solid var(--color-border);border-radius:var(--rayon);padding:14px 16px;box-shadow:var(--shadow-sm)}
.chiffres b{display:block;font-size:1.75rem;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.chiffres span{color:var(--color-muted-foreground);font-size:.875rem}
.colonnes{display:grid;gap:var(--space-lg);margin-top:var(--space-lg);align-items:start}
@media(min-width:1100px){.colonnes{grid-template-columns:380px 1fr}}
.boite{background:var(--color-card);border:1px solid var(--color-border);border-radius:var(--rayon);padding:20px 22px;box-shadow:var(--shadow-sm)}
.boite h2{font-size:1.25rem;margin-bottom:var(--space-md)}
.champ{display:grid;gap:6px;margin-bottom:14px;font-weight:600;font-size:.9rem}.champ small{font-weight:400;color:var(--color-muted-foreground)}
.champ input,.champ select{font:inherit;font-size:16px;font-weight:400;min-height:44px;padding:10px 12px;border:1px solid #CBD5E1;border-radius:8px;width:100%;background:#fff;color:var(--color-foreground);
transition:border-color var(--duree) var(--courbe),box-shadow var(--duree) var(--courbe)}
.champ input:focus,.champ select:focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px rgba(37,99,235,.2)}
.deux{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.bouton.petit{min-height:40px;padding:8px 14px;font-size:.875rem}
.bouton.neutre{background:var(--color-muted);color:var(--color-foreground)}.bouton.neutre:hover{background:#DCE4F0}
.bouton.danger{background:transparent;color:var(--color-destructive);border-color:#FECACA}.bouton.danger:hover{background:#FEF2F2}
.prospect{display:grid;gap:12px;padding:18px 0;border-top:1px solid var(--color-border)}
.prospect:first-of-type{border-top:0;padding-top:0}
.ligne1{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px;align-items:baseline}
.ligne1 h3{font-size:1.125rem;font-weight:700;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ligne1 .meta{color:var(--color-muted-foreground);font-size:.875rem}
.puce{display:inline-block;font-weight:600;font-size:.75rem;border-radius:999px;padding:3px 10px;letter-spacing:.01em}
.puce.pret{background:var(--color-succes-fond);color:var(--color-succes)}.puce.erreur{background:#FEE2E2;color:#B91C1C}.puce.attente{background:var(--color-alerte-fond);color:var(--color-alerte)}
.stats{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:.9rem;color:var(--color-muted-foreground)}.stats b{color:var(--color-foreground)}
.message textarea{font:inherit;font-size:.875rem;line-height:1.5;width:100%;height:118px;padding:10px 12px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-background);color:var(--color-foreground);resize:vertical}
.actions-p{display:flex;flex-wrap:wrap;gap:8px}
.actions-p form{margin:0}
.erreur-txt{color:#B91C1C;font-size:.875rem}
.tableau{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.875rem}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--color-border);vertical-align:top}
th{color:var(--color-muted-foreground);font-weight:600;font-size:.8rem;text-transform:uppercase;letter-spacing:.05em}.vide{color:var(--color-muted-foreground)}
`;

const SCRIPT_ADMIN = `
document.querySelectorAll('[data-copier]').forEach(function(b){b.addEventListener('click',function(){
var t=document.getElementById(b.getAttribute('data-copier'));t.select();
(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).catch(function(){document.execCommand('copy');})
.finally(function(){var x=b.textContent;b.textContent='Copié';setTimeout(function(){b.textContent=x;},1500);});});});
`;

export function pageAdmin(env: Env, d: DonneesAdmin): string {
  const prets = d.prospects.filter(p => p.statut === "pret").length;
  const vus = d.prospects.filter(p => p.vues > 0).length;
  const cartes = d.prospects.map((p, i) => {
    const r: Rapport | null = p.rapport ? JSON.parse(p.rapport) : null;
    const puce = p.statut === "pret" ? `<span class="puce pret">Prête</span>`
      : p.statut === "erreur" ? `<span class="puce erreur">Erreur</span>`
      : `<span class="puce attente">${d.historiquePret ? "En préparation" : "Attend la base"}</span>`;
    const msg = messageProspect(env, p, r);
    return `<article class="prospect"><div class="ligne1"><h3>${esc(p.entreprise)} ${puce}</h3>
<span class="meta">${esc(p.ville ?? "")}${p.ville ? " · " : ""}dép. ${esc((JSON.parse(p.departements) as string[]).join(", "))}${p.contact ? ` · ${esc(p.contact)}` : ""}</span></div>
${p.statut === "erreur" ? `<p class="erreur-txt">${esc(p.erreur ?? "")}</p>` : ""}
${r ? `<div class="stats"><span><b>${r.marches.length}</b> marchés retenus</span><span><b>${r.montant_total ? euros(r.montant_total) : "—"}</b></span>
<span>${r.candidats} candidats · ${r.annonces_lues} avis lus</span><span><b>${p.vues}</b> vue${p.vues > 1 ? "s" : ""}${p.derniere_vue ? ` (dernière le ${esc(p.derniere_vue.slice(0, 16).replace("T", " à "))})` : ""}</span></div>` : ""}
${msg ? `<div class="message"><textarea id="msg-${i}" readonly aria-label="Message pour ${esc(p.entreprise)}">${esc(msg)}</textarea></div>` : ""}
<div class="actions-p">${msg ? `<button type="button" class="bouton principal petit" data-copier="msg-${i}">Copier le message</button>` : ""}
${r ? `<a class="bouton neutre petit" href="/admin/apercu/${esc(p.slug)}" target="_blank">Voir la page</a>` : ""}
<form method="post" action="/admin/prospects/${esc(p.slug)}/regenerer"><button class="bouton neutre petit">Regénérer</button></form>
<form method="post" action="/admin/prospects/${esc(p.slug)}/supprimer" onsubmit="return confirm('Supprimer ${esc(p.entreprise).replace(/'/g, "")} ?')"><button class="bouton danger petit">Supprimer</button></form></div></article>`;
  }).join("");
  const demandes = d.demandes.map(x => `<tr><td>${esc(x.cree_le.slice(0, 16).replace("T", " "))}</td><td><a href="mailto:${esc(x.email)}">${esc(x.email)}</a></td>
<td>${esc(x.slug)}</td><td>${esc(x.message)}</td></tr>`).join("");
  const journal = d.journal.map(j => `<tr><td>${esc(j.time.slice(0, 16).replace("T", " "))}</td><td>${esc(j.niveau)}</td><td>${esc(j.message)}</td></tr>`).join("");
  const corps = `${barreHaut(env, `<span>Administration</span>`)}<main id="contenu"><div class="conteneur">
${d.configManquante.length ? `<p class="alerte">${IC.alerte}Configuration manquante : ${esc(d.configManquante.join(", "))}</p>` : ""}
<div class="chiffres"><div><b>${d.prospects.length}</b><span>prospects</span></div><div><b>${prets}</b><span>pages prêtes</span></div>
<div><b>${vus}</b><span>pages ouvertes</span></div><div><b>${d.demandes.length}</b><span>demandes d'essai</span></div>
<div><b>${d.nbAvis.toLocaleString("fr-FR")}</b><span>${d.historiquePret ? "avis en base, à jour" : `avis en base, chargement (${esc(d.curseur?.jour ?? "…")})`}</span></div></div>
<div class="colonnes"><form class="boite" method="post" action="/admin/prospects"><h2>Nouveau prospect</h2>
<label class="champ">Entreprise<input name="entreprise" required maxlength="120" placeholder="Peinture Martin"></label>
<div class="deux"><label class="champ">Ville<input name="ville" maxlength="80" placeholder="Lyon"></label>
<label class="champ">Départements<input name="departements" required maxlength="200" placeholder="69, 38, 01"></label></div>
<label class="champ">Métier <small>Une phrase : l'IA s'en sert pour trier</small><input name="metier" required maxlength="400" placeholder="Peinture intérieure et extérieure, ravalement de façades"></label>
<label class="champ">Mots-clés <small>Séparés par des virgules</small><input name="mots_cles" required maxlength="400" placeholder="peinture, ravalement, façade, revêtement"></label>
<label class="champ">Mots à exclure<input name="exclusions" maxlength="400" placeholder="routier, signalisation"></label>
<div class="deux"><label class="champ">Type<select name="types"><option value="TRAVAUX">Travaux</option><option value="SERVICES">Services</option>
<option value="FOURNITURES">Fournitures</option><option value="">Tous</option></select></label>
<label class="champ">Montant max. (€)<input name="montant_max" type="number" min="0" step="1000" placeholder="300000"></label></div>
<label class="champ">Contact <small>E-mail ou LinkedIn, pour vous seul</small><input name="contact" maxlength="200"></label>
<button class="bouton principal" style="width:100%">Créer la page</button></form>
<section class="boite"><h2>Pages</h2>${cartes || `<p class="vide">Aucun prospect pour l'instant : remplissez le formulaire.</p>`}</section></div>
<div class="colonnes" style="grid-template-columns:1fr"><section class="boite"><h2>Demandes d'essai</h2>
<div class="tableau"><table><tr><th>Date</th><th>E-mail</th><th>Page</th><th>Message</th></tr>${demandes || `<tr><td colspan="4" class="vide">Aucune demande pour l'instant.</td></tr>`}</table></div></section>
<section class="boite"><h2>Journal</h2><div class="tableau"><table>${journal || `<tr><td class="vide">Rien à signaler.</td></tr>`}</table></div></section></div>
</div></main>`;
  return gabarit(env, "Administration", CSS_ADMIN, corps, SCRIPT_ADMIN);
}
