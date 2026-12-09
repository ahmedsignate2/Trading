// Pages HTML rendues côté serveur : page « marchés ratés » d'un prospect et espace d'administration.
// Direction : chaque marché est présenté comme un panneau de chantier (le panneau que tout patron du BTP
// voit sur ses chantiers) ; jaune de signalisation et bleu institutionnel ; polices Barlow, hébergées ici.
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

const POLICES = `
@font-face{font-family:"Barlow Condensed";font-weight:600;font-display:swap;src:url(/polices/barlow-condensed-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-weight:700;font-display:swap;src:url(/polices/barlow-condensed-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-weight:400;font-display:swap;src:url(/polices/barlow-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-weight:600;font-display:swap;src:url(/polices/barlow-latin-600-normal.woff2) format("woff2")}`;

const BASE = `${POLICES}
:root{--nuit:#0f2a47;--nuit2:#16385e;--signal:#ffc41f;--signal2:#ffd65c;--beton:#e6e9ed;--papier:#fff;--encre:#16202c;
--gris:#56606d;--trait:#cdd3da;--vert:#137a43;--vert-fond:#e2f3e9;--orange:#a84a0c;--orange-fond:#fff1e3;
--titre:"Barlow Condensed","Arial Narrow",system-ui,sans-serif;--texte:"Barlow",system-ui,-apple-system,"Segoe UI",sans-serif;
--dur-fast:120ms;--dur-base:200ms;--dur-reveal:700ms;--dur-hero:1000ms;--ease-standard:cubic-bezier(.2,0,0,1);
--ease-enter:cubic-bezier(.05,.7,.1,1);--ease-cine:cubic-bezier(.16,1,.3,1);--stagger:70ms}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;font:400 17px/1.55 var(--texte);color:var(--encre);background:var(--beton)}
h1,h2,h3{font-family:var(--titre);font-weight:700;line-height:1.02;letter-spacing:-.01em;margin:0;text-wrap:balance}
p{margin:0}a{color:inherit}
:focus-visible{outline:3px solid var(--signal);outline-offset:3px;border-radius:4px}
.conteneur{width:min(1160px,100% - 2.5rem);margin-inline:auto}
.evitement{position:absolute;left:1rem;top:-4rem;z-index:20;background:var(--signal);color:var(--encre);padding:.7rem 1rem;border-radius:8px;font-weight:600}
.evitement:focus{top:1rem}
.visuellement-cache{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.bouton{display:inline-flex;align-items:center;justify-content:center;gap:.5em;min-height:52px;padding:0 1.5rem;border-radius:10px;
font:600 1.05rem/1 var(--texte);text-decoration:none;cursor:pointer;border:2px solid transparent;
transition:transform var(--dur-fast) var(--ease-standard),background-color var(--dur-base) var(--ease-standard)}
.bouton:hover{transform:translateY(-2px)}.bouton:active{transform:translateY(0) scale(.98)}
.bouton.jaune{background:var(--signal);color:var(--encre)}.bouton.jaune:hover{background:var(--signal2)}
.bouton.contour{border-color:currentColor;color:inherit;background:transparent}
.bouton.bleu{background:var(--nuit);color:#fff}.bouton.bleu:hover{background:var(--nuit2)}
/* Ombre décalée inspirée de Uiverse.io par andrew-demchenk0 (licence MIT) : le bouton « s'enfonce » au clic. */
.bouton.relief{border-color:var(--encre);box-shadow:4px 4px 0 var(--encre);transition:transform var(--dur-fast) var(--ease-standard),box-shadow var(--dur-fast) var(--ease-standard),background-color var(--dur-base) var(--ease-standard)}
.bouton.relief:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--encre)}
.bouton.relief:active{transform:translate(4px,4px);box-shadow:0 0 0 var(--encre)}
.fleche{display:inline-block;transition:transform var(--dur-base) var(--ease-standard)}
.bouton:hover .fleche{transform:translateX(4px)}
.bouton[aria-busy=true]{cursor:progress;opacity:.92}
/* Spinner inspiré de Uiverse.io par mrhyddenn (licence MIT). */
.rond{width:1.15em;height:1.15em;border-radius:50%;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;animation:tourner 1s linear infinite}
@keyframes tourner{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}.bouton,.fleche{transition:none}.bouton:hover,.bouton:active,.bouton.relief:hover,.bouton.relief:active,.bouton:hover .fleche{transform:none}.rond{animation-duration:3s}}`;

const CSS_RAPPORT = `
.barre{background:var(--nuit);color:#fff}
.barre .conteneur{display:flex;justify-content:space-between;align-items:center;gap:1rem;min-height:60px}
.marque{display:flex;align-items:center;gap:.6rem;font:700 1.25rem/1 var(--titre);letter-spacing:.01em}
.marque svg{flex:none}.barre .date{font-size:.92rem;color:#c3cfdd}

/* Premier écran */
.hero{background:var(--nuit);color:#fff;padding:clamp(1.5rem,5vw,4rem) 0 clamp(2.5rem,7vw,5.5rem);overflow:hidden}
.hero .conteneur{display:grid;gap:clamp(2rem,4vw,3.5rem);align-items:center}
@media(min-width:960px){.hero .conteneur{grid-template-columns:1.15fr .85fr}}
.pour{font-size:1.1rem;color:#d5deea;margin-bottom:.6rem}.pour b{color:#fff;font-weight:600}
.hero h1{font-size:clamp(2.3rem,1.2rem + 5.2vw,5.2rem);max-width:13ch}
.hero h1 .chiffre{display:block;color:var(--signal);font-size:clamp(4.2rem,1rem + 15vw,10.5rem);line-height:.88;letter-spacing:-.03em;
font-variant-numeric:tabular-nums;margin-bottom:.12em;white-space:nowrap}
.hero .contexte{font-size:1.12rem;color:#d5deea;max-width:46ch;margin-top:1.3rem}
.ouverts{display:flex;gap:.7rem;align-items:flex-start;margin-top:1.4rem;max-width:46ch;font-weight:600;font-size:1.1rem}
.ouverts::before{content:"";flex:none;width:12px;height:12px;border-radius:50%;background:#3ddc84;margin-top:.45em;box-shadow:0 0 0 5px rgba(61,220,132,.18)}
.actions{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:1.6rem}
.precision{font-size:.92rem;color:#aebdcf;margin-top:1.1rem;max-width:52ch}
@media(max-width:759px){.hero .conteneur{gap:1.6rem}.hero .contexte{font-size:1.05rem;margin-top:1rem}.ouverts{font-size:1.02rem;margin-top:1rem}
.actions .bouton.contour{display:none}.precision{order:9}.barre .date{display:none}}

/* Le panneau de chantier */
.panneau{background:var(--papier);color:var(--encre);border-radius:6px;box-shadow:0 1px 0 rgba(15,42,71,.08),0 18px 40px -22px rgba(15,42,71,.45);
display:flex;flex-direction:column;overflow:hidden}
.panneau .tete{background:var(--nuit);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:.8rem;
padding:.65rem 1rem;font:700 1rem/1.1 var(--titre);letter-spacing:.06em}
.panneau .tete .note{letter-spacing:.02em;font-size:.98rem;color:var(--signal)}
.panneau .corps{padding:1.1rem 1.1rem 1.2rem;display:grid;gap:.9rem;flex:1}
.panneau h3,.titre-panneau{font:700 1.45rem/1.1 var(--titre);text-wrap:balance}
.panneau dl{display:grid;grid-template-columns:auto 1fr;gap:.35rem 1rem;margin:0;font-size:.98rem}
.panneau dt{color:var(--gris)}.panneau dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.etat{font-weight:600}.etat.ouvert{color:var(--vert)}.etat.clos{color:var(--gris)}
.pourquoi{border-left:4px solid var(--signal);padding:.1rem 0 .1rem .8rem}
.attention{background:var(--orange-fond);color:var(--orange);border-radius:6px;padding:.55rem .75rem;font-weight:600;font-size:.97rem}
.panneau .pied{display:flex;justify-content:space-between;align-items:center;gap:1rem;border-top:1px solid var(--trait);padding:.4rem .4rem .4rem 1.1rem}
.panneau .pied small{color:var(--gris)}
.lien-avis{display:inline-flex;align-items:center;min-height:44px;padding:0 .8rem;font-weight:600;color:var(--nuit2);text-decoration:none;border-radius:8px}
.lien-avis:hover{background:var(--beton)}
.vedette{position:relative;transform:rotate(-1.4deg)}
.vedette .poteaux{display:flex;justify-content:space-around;height:56px}
.vedette .poteaux span{width:14px;background:linear-gradient(90deg,#9aa5b1,#c7ced6 45%,#8a96a3);border-radius:0 0 3px 3px}
.vedette .panneau{border-radius:4px}

/* Sections */
section.bloc{padding:clamp(3rem,8vw,6rem) 0}
.bloc h2{font-size:clamp(2rem,1.3rem + 3vw,3.4rem);max-width:20ch}
.bloc .intro{font-size:1.12rem;color:var(--gris);max-width:58ch;margin-top:.8rem}
.grille-panneaux{display:grid;gap:1.4rem;margin-top:2.2rem}
@media(min-width:760px){.grille-panneaux{grid-template-columns:repeat(2,1fr)}}
.blanc{background:var(--papier)}
.suite{margin-top:1.6rem}.suite summary{list-style:none;width:fit-content}.suite summary::-webkit-details-marker{display:none}
.suite[open] summary{display:none}
.rates{list-style:none;padding:0;margin:2rem 0 0;border-top:2px solid var(--encre)}
.rates li{display:grid;gap:.25rem 1.5rem;padding:1rem 0;border-bottom:1px solid var(--trait)}
@media(min-width:760px){.rates li{grid-template-columns:1fr 11rem 9rem;align-items:baseline}}
.rates .objet{font-weight:600}.rates .objet small{display:block;font-weight:400;color:var(--gris)}
.rates .montant{font:700 1.25rem/1.2 var(--titre)}.rates .clos{color:var(--gris)}
.rates a{text-decoration-thickness:1px;text-underline-offset:3px}

/* Mémoire */
.memoire-zone{display:grid;gap:2.5rem;align-items:start}
@media(min-width:960px){.memoire-zone{grid-template-columns:.8fr 1.2fr}.memoire-zone .explication{position:sticky;top:2rem}}
.explication ul{margin:1.4rem 0 0;padding:0;list-style:none;display:grid;gap:.9rem}
.explication li{display:grid;grid-template-columns:28px 1fr;gap:.7rem;align-items:start}
.explication li svg{margin-top:.15rem}
mark{background:#ffe9a3;color:var(--encre);padding:0 .2em;border-radius:3px}
.feuille{background:var(--papier);border-radius:4px;box-shadow:0 30px 60px -35px rgba(15,42,71,.5);padding:clamp(1.4rem,4vw,2.8rem);position:relative}
.feuille .entete{border-bottom:2px solid var(--encre);padding-bottom:1rem;margin-bottom:.4rem}
.feuille .entete p{color:var(--gris);font-size:.95rem}.feuille .entete h3{font-size:1.6rem;margin-top:.3rem}
.feuille h3{font-size:1.5rem;margin:1.6rem 0 .5rem}.feuille h4{font:700 1.2rem/1.2 var(--titre);margin:1.2rem 0 .4rem}
.feuille p,.feuille li{max-width:68ch}.feuille p{margin:.6rem 0}.feuille ul{padding-left:1.2rem}
.feuille.replie .contenu{max-height:560px;overflow:hidden}
.feuille .voile{display:none}
.feuille.replie .voile{display:block;position:absolute;left:0;right:0;bottom:4.5rem;height:160px;pointer-events:none;
background:linear-gradient(rgba(255,255,255,0),#fff)}
.feuille .deplier{display:none;margin-top:1rem}.feuille.js .deplier{display:inline-flex}.feuille .deplier[hidden]{display:none}

/* E-mail du matin */
.matin{display:grid;gap:2.5rem;align-items:center}
@media(min-width:960px){.matin{grid-template-columns:1fr 1fr}}
.etapes{list-style:none;counter-reset:e;padding:0;margin:1.8rem 0 0;display:grid;gap:1.3rem}
.etapes li{counter-increment:e;display:grid;grid-template-columns:3rem 1fr;gap:.9rem;align-items:start}
.etapes li::before{content:counter(e);font:700 2.4rem/1 var(--titre);color:var(--nuit)}
.etapes b{display:block;font-size:1.1rem}
.mail{background:var(--papier);border-radius:12px;box-shadow:0 30px 60px -35px rgba(15,42,71,.55);overflow:hidden;font-size:.97rem}
.mail .entetes{padding:1rem 1.2rem;border-bottom:1px solid var(--trait);display:grid;gap:.2rem}
.mail .entetes span{color:var(--gris)}.mail .entetes b{font-size:1.1rem}
.mail ul{list-style:none;margin:0;padding:.4rem 1.2rem 1rem}
.mail li{display:grid;grid-template-columns:auto 1fr;gap:.2rem .8rem;padding:.8rem 0;border-bottom:1px solid var(--beton)}
.mail li:last-child{border:0}
.mail .pastille{grid-row:span 2;font:700 1rem/1 var(--titre);background:var(--vert-fond);color:var(--vert);border-radius:6px;padding:.4rem .45rem;align-self:start}
.mail li small{color:var(--gris)}

/* Essai */
.essai{background:var(--signal);padding:clamp(3rem,8vw,6rem) 0}
.essai .conteneur{display:grid;gap:2rem;align-items:start}
@media(min-width:960px){.essai .conteneur{grid-template-columns:1fr 1fr}}
.essai h2{font-size:clamp(2.2rem,1.3rem + 3.4vw,3.8rem);max-width:14ch}
.promesses{list-style:none;padding:0;margin:1.5rem 0 0;display:grid;gap:.6rem;font-size:1.15rem;font-weight:600}
.promesses li{display:flex;gap:.6rem;align-items:center}
.formulaire{background:var(--papier);border-radius:14px;padding:clamp(1.3rem,4vw,2rem);display:grid;gap:1rem;box-shadow:0 30px 60px -35px rgba(80,60,0,.6)}
.formulaire label{font-weight:600;display:grid;gap:.35rem}
.formulaire label span{font-weight:400;color:var(--gris);font-size:.95rem}
.formulaire input,.formulaire textarea{font:inherit;padding:.8rem .9rem;border:2px solid var(--trait);border-radius:10px;width:100%;background:#fff;color:var(--encre);
transition:border-color var(--dur-base) var(--ease-standard)}
.formulaire input:focus,.formulaire textarea:focus{outline:none;border-color:var(--nuit2)}
.formulaire .bouton{width:100%}.formulaire .mention{font-size:.9rem;color:var(--gris)}
.piege{position:absolute;left:-5000px}
/* Étiquette posée sur le cadre, inspirée de Uiverse.io par kamehame-ha (licence MIT). */
.cadre{display:grid}
.formulaire .cadre>label{display:block;justify-self:start;position:relative;top:.7rem;margin-left:.7rem;padding:0 .4rem;background:var(--papier);font-weight:700;font-size:.95rem;color:var(--nuit);z-index:1}
.formulaire .cadre>label span{font-weight:400;font-size:inherit}
.cadre input,.cadre textarea{padding-top:1.05rem}
.cadre:focus-within>label{color:var(--nuit2)}

footer.pied-page{background:#0b1f35;color:#b9c6d6;padding:2.5rem 0 7rem;font-size:.93rem;line-height:1.6}
footer.pied-page .conteneur{display:grid;gap:.8rem}footer.pied-page a{color:#fff}
@media(min-width:760px){footer.pied-page{padding-bottom:2.5rem}}

/* Barre d'action mobile */
.barre-mobile{position:fixed;left:0;right:0;bottom:0;z-index:10;padding:.7rem 1rem calc(.7rem + env(safe-area-inset-bottom));
background:rgba(15,42,71,.97);display:flex;gap:.8rem;align-items:center;justify-content:space-between;color:#fff;
transition:transform var(--dur-base) var(--ease-standard)}
.barre-mobile p{font-size:.95rem;line-height:1.25}.barre-mobile .bouton{min-height:48px;padding:0 1.1rem;flex:none}
.barre-mobile.cachee{transform:translateY(110%)}
@media(min-width:760px){.barre-mobile{display:none}}

/* Arrivée du premier écran (recette 01, adaptée) */
.m{display:inline-block;overflow:clip;vertical-align:top;padding-block:.06em .12em;margin-block:-.06em -.12em}
.m-in{display:inline-block}
@media (prefers-reduced-motion:no-preference){
  .decoupe .m-in{animation:monter var(--dur-reveal) var(--ease-enter) both;animation-delay:calc(var(--i)*var(--stagger) + 80ms)}
  .js .apres{animation:apparaitre 600ms var(--ease-enter) both;animation-delay:calc(var(--n,8)*var(--stagger) + 260ms)}
  .js .vedette{animation:poser var(--dur-hero) var(--ease-cine) both;animation-delay:calc(var(--n,8)*var(--stagger) + 180ms)}
}
@keyframes monter{from{transform:translateY(110%) rotate(3deg)}}
@keyframes apparaitre{from{opacity:0;transform:translateY(.75rem)}}
@keyframes poser{from{opacity:0;transform:translateY(2.5rem) rotate(-4deg)}to{opacity:1;transform:rotate(-1.4deg)}}
`;

const LOGO = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="3" width="26" height="17" rx="2" fill="#ffc41f"/>
<rect x="2" y="3" width="26" height="5" rx="1.5" fill="#fff"/><rect x="7" y="20" width="3" height="8" fill="#c7ced6"/><rect x="20" y="20" width="3" height="8" fill="#c7ced6"/></svg>`;
const COCHE = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0f2a47"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#ffc41f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function gabarit(env: Env, titre: string, css: string, corps: string, script = "", description = ""): string {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#0f2a47"><title>${esc(titre)}</title>
${description ? `<meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website">` : ""}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(LOGO.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'))}">
<link rel="preload" href="/polices/barlow-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/polices/barlow-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${BASE}${css}</style></head><body><a class="evitement" href="#contenu">Aller au contenu</a>${corps}${script ? `<script>${script}</script>` : ""}</body></html>`;
}

const barreHaut = (env: Env, droite = "") => `<header class="barre"><div class="conteneur">
<div class="marque">${LOGO}<span>${esc(nomService(env))}</span></div>${droite}</div></header>`;

// ---------- Page « marchés ratés » ----------

function panneau(m: MarcheRetenu, aujourdhui: string, enTete = false): string {
  const limite = m.date_limite ? m.date_limite.slice(0, 10) : null;
  const ouvert = !!limite && limite >= aujourdhui;
  const reste = limite ? joursEntre(aujourdhui, limite) : 0;
  const etat = !limite ? `<span class="etat clos">Date limite non précisée</span>`
    : ouvert ? `<span class="etat ouvert">Avant le ${esc(dateLongue(limite))}${reste <= 1 ? " (dernier jour)" : ` · ${reste} jours restants`}</span>`
    : `<span class="etat clos">Clôturé le ${esc(dateLongue(limite))}</span>`;
  return `<article class="panneau"><div class="tete"><span>MARCHÉ PUBLIC</span><span class="note">${m.score}/100 pour vous</span></div>
<div class="corps">${enTete ? `<p class="titre-panneau">${esc(m.objet)}</p>` : `<h3>${esc(m.objet)}</h3>`}
<dl><dt>Acheteur</dt><dd>${esc(m.acheteur ?? "Non précisé")}</dd>
<dt>Montant estimé</dt><dd>${m.montant ? euros(m.montant) : "Non publié"}</dd>
<dt>Réponse</dt><dd>${etat}</dd>
<dt>Lieu</dt><dd>Département${listeDeps(m.departements).includes(",") ? "s" : ""} ${esc(listeDeps(m.departements))}</dd></dl>
<p class="pourquoi">${esc(m.raison)}</p>${m.vigilance ? `<p class="attention">À vérifier : ${esc(m.vigilance)}</p>` : ""}</div>
<div class="pied"><small>Publié le ${esc(dateLongue(m.date_parution))}</small>
<a class="lien-avis" href="${esc(m.url)}" target="_blank" rel="noopener">Lire l'avis officiel<span class="visuellement-cache"> : ${esc(m.objet)}</span></a></div></article>`;
}

const SCRIPT_RAPPORT = `
document.documentElement.classList.add('js');document.body.classList.add('js');
// Titre : les mots montent derrière un masque (recette 01). Le texte complet reste lu d'un bloc.
var h=document.querySelector('[data-cinetique]');
if(h){var i=0;h.querySelectorAll('[data-mots]').forEach(function(s){var t=s.textContent.trim().replace(/\\s+/g,' ');
s.setAttribute('aria-hidden','true');s.innerHTML=t.split(' ').map(function(m){return '<span class="m"><span class="m-in" style="--i:'+(i++)+'">'+m+'</span></span>'}).join(' ');});
var lu=document.createElement('span');lu.className='visuellement-cache';lu.textContent=h.getAttribute('aria-label')||'';h.prepend(lu);h.removeAttribute('aria-label');
document.querySelector('.hero').style.setProperty('--n',Math.min(i,10));h.classList.add('decoupe');}
// Mémoire : replié s'il est long, avec un bouton pour tout lire.
var f=document.querySelector('.feuille');
if(f){f.classList.add('js');var c=f.querySelector('.contenu'),b=f.querySelector('.deplier');
if(c.scrollHeight>760){f.classList.add('replie');b.setAttribute('aria-expanded','false');}else{b.hidden=true;}
b.addEventListener('click',function(){var r=f.classList.toggle('replie');b.setAttribute('aria-expanded',String(!r));b.textContent=r?'Lire tout le mémoire':'Replier le mémoire';});}
// Barre d'action mobile : masquée quand le formulaire est à l'écran.
var bm=document.querySelector('.barre-mobile'),ess=document.getElementById('essai');
if(bm&&ess&&'IntersectionObserver' in window){new IntersectionObserver(function(e){bm.classList.toggle('cachee',e[0].isIntersecting);}).observe(ess);}
// Envoi : le bouton affiche un spinner et ne peut pas être cliqué deux fois.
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

  const hero = `<section class="hero"><div class="conteneur"><div>
<p class="pour apres">Pour <b>${esc(p.entreprise)}</b>${p.ville ? `, ${esc(p.ville)}` : ""}</p>
<h1 data-cinetique aria-label="${esc(chiffre + " " + suite)}"><span class="chiffre" data-mots>${esc(chiffre)}</span><span data-mots>${esc(suite)}</span></h1>
<p class="contexte apres">${n ? `${n} ${pluriel(n, "marché retenu", "marchés retenus")} parmi les ${r.annonces_lues} avis publiés au BOAMP dans vos départements (${esc(zone)}).` : `Nous avons lu les ${r.annonces_lues} avis publiés au BOAMP dans vos départements (${esc(zone)}) : aucun ne correspondait à votre métier.`}</p>
${ouverts.length ? `<p class="ouverts apres">${ouverts.length === 1 ? "Un de ces marchés est encore ouvert : vous pouvez y répondre." : `${ouverts.length} de ces marchés sont encore ouverts : vous pouvez y répondre.`}</p>` : ""}
<div class="actions apres"><a class="bouton jaune relief" href="#essai">Recevoir mes marchés chaque matin <span class="fleche" aria-hidden="true">→</span></a>
${n ? `<a class="bouton contour" href="#marches">Voir les ${n} marchés</a>` : ""}</div>
<p class="precision apres">Avis du ${esc(dateLongue(r.du))} au ${esc(dateLongue(r.au))}.${r.sans_montant && r.montant_total > 0 ? ` Le total ne compte que les montants publiés : ${r.sans_montant} ${pluriel(r.sans_montant, "marché n'en indique", "marchés n'en indiquent")} pas.` : ""}</p></div>
${vedette ? `<div class="vedette" aria-label="Le marché le plus proche de votre activité">${panneau(vedette, aujourdhui, true)}<div class="poteaux" aria-hidden="true"><span></span><span></span></div></div>` : ""}
</div></section>`;

  const sectionOuverts = ouverts.length ? `<section class="bloc" id="marches"><div class="conteneur">
<h2>${ouverts.length === 1 ? "Encore ouvert : vous pouvez répondre" : `${ouverts.length} marchés encore ouverts`}</h2>
<p class="intro">Classés par date limite. Le score indique à quel point le marché correspond à votre métier, à votre zone et à votre taille.</p>
<div class="grille-panneaux">${ouverts.slice(0, 6).map(m => panneau(m, aujourdhui)).join("")}</div>
${ouverts.length > 6 ? `<details class="suite"><summary class="bouton bleu">Voir les ${ouverts.length - 6} autres marchés ouverts</summary>
<div class="grille-panneaux">${ouverts.slice(6).map(m => panneau(m, aujourdhui)).join("")}</div></details>` : ""}</div></section>` : "";

  const sectionClos = clos.length ? `<section class="bloc blanc"${ouverts.length ? "" : ` id="marches"`}><div class="conteneur">
<h2>${clos.length === 1 ? "Le marché déjà clôturé" : `Les ${clos.length} marchés déjà clôturés`}</h2>
<p class="intro">Ceux-là sont passés : ils montrent ce que vous recevriez chaque semaine.</p>
<ul class="rates">${clos.map(m => `<li><span class="objet"><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.objet)}</a>
<small>${esc(m.acheteur ?? "Acheteur non précisé")} · dép. ${esc(listeDeps(m.departements))} · ${m.score}/100</small></span>
<span class="montant">${m.montant ? euros(m.montant) : "Montant non publié"}</span>
<span class="clos">${m.date_limite ? `Clôturé le ${esc(dateCourte(m.date_limite))}` : "Date non précisée"}</span></li>`).join("")}</ul></div></section>` : "";

  const sectionMemoire = r.exemple ? `<section class="bloc"><div class="conteneur memoire-zone">
<div class="explication"><h2>Votre mémoire technique, déjà commencé</h2>
<p class="intro">Pour « ${esc(r.exemple.objet)} », voici le premier jet rédigé à partir de l'avis de l'acheteur.</p>
<ul><li>${COCHE}<span>Il reprend les besoins de l'acheteur avec ses propres mots.</span></li>
<li>${COCHE}<span>Les passages <mark>[surlignés]</mark> sont à compléter avec vos informations : effectif, références, matériel.</span></li>
<li>${COCHE}<span>Vous relisez, vous ajustez, vous déposez : quelques heures au lieu de plusieurs jours.</span></li></ul></div>
<article class="feuille"><div class="entete"><p>Mémoire technique · candidat : ${esc(p.entreprise)}</p><h3>${esc(r.exemple.objet)}</h3></div>
<div class="contenu">${markdown(r.exemple.texte)}</div><div class="voile" aria-hidden="true"></div>
<button type="button" class="bouton bleu deplier">Lire tout le mémoire</button></article></div></section>` : "";

  const apercuMail = (ouverts.length ? ouverts : r.marches).slice(0, 3);
  const sectionMatin = `<section class="bloc blanc"><div class="conteneur matin">
<div><h2>Chaque matin, vos marchés dans votre boîte mail</h2>
<ol class="etapes"><li><span><b>Chaque nuit, tous les nouveaux avis</b>Le BOAMP et les marchés européens publiés en France, lus en entier.</span></li>
<li><span><b>Triés pour votre entreprise</b>Votre métier, vos départements, la taille de chantier que vous pouvez prendre.</span></li>
<li><span><b>Un e-mail à 7 h, deux minutes de lecture</b>Vous choisissez ; pour ceux qui vous intéressent, le mémoire est préparé.</span></li></ol></div>
${apercuMail.length ? `<div class="mail" aria-label="Exemple d'e-mail du matin"><div class="entetes"><span>De : ${esc(nomService(env))}</span>
<b>${apercuMail.length} ${pluriel(apercuMail.length, "marché", "marchés")} pour ${esc(p.entreprise)} ce matin</b></div>
<ul>${apercuMail.map(m => `<li><span class="pastille">${m.score}</span><b>${esc(m.objet.length > 90 ? m.objet.slice(0, 88) + "…" : m.objet)}</b>
<small>${esc(m.acheteur ?? "")}${m.montant ? ` · ${euros(m.montant)}` : ""}${m.date_limite ? ` · avant le ${esc(dateCourte(m.date_limite))}` : ""}</small></li>`).join("")}</ul></div>` : ""}
</div></section>`;

  const contact = env.CONTACT_EMAIL ? `<a href="mailto:${esc(env.CONTACT_EMAIL)}">${esc(env.CONTACT_EMAIL)}</a>` : "";
  const sectionEssai = `<section class="essai" id="essai"><div class="conteneur">
<div><h2>Essayez 30 jours, gratuitement</h2>
<ul class="promesses"><li>${COCHE}Sans engagement</li><li>${COCHE}Sans carte bancaire</li><li>${COCHE}Un premier mémoire offert</li></ul></div>
<form class="formulaire" method="post" action="${esc(action)}">
<div class="cadre"><label for="essai-email">Votre adresse e-mail</label><input id="essai-email" type="email" name="email" required maxlength="200" autocomplete="email" inputmode="email"></div>
<div class="cadre"><label for="essai-message">Une précision ? <span>(facultatif)</span></label><textarea id="essai-message" name="message" maxlength="1000" rows="3" placeholder="Métiers, départements, taille de chantier…"></textarea></div>
<label class="piege" aria-hidden="true">Ne pas remplir<input type="text" name="site" tabindex="-1" autocomplete="off"></label>
<button class="bouton bleu relief" type="submit">Démarrer mon essai gratuit <span class="fleche" aria-hidden="true">→</span></button>
<p class="mention">Votre adresse sert uniquement à vous envoyer les marchés. Désinscription en un clic.</p></form></div></section>`;

  const pied = `<footer class="pied-page"><div class="conteneur">
<p>Source : avis publiés au Bulletin officiel des annonces des marchés publics (BOAMP), données ouvertes de la DILA.
Le tri, les scores et les textes sont produits automatiquement : vérifiez toujours l'avis officiel et le dossier de consultation avant de répondre.</p>
<p>${contact ? `Contact : ${contact}. ` : ""}Vous ne souhaitez plus être contacté ? Répondez « stop » au message reçu.</p></div></footer>
<div class="barre-mobile"><p>${n ? `${n} ${pluriel(n, "marché", "marchés")} pour vous` : "Vos marchés chaque matin"}</p><a class="bouton jaune" href="#essai">Essai gratuit</a></div>`;

  return gabarit(env, n ? `${n} ${pluriel(n, "marché public", "marchés publics")} pour ${p.entreprise}` : `Marchés publics pour ${p.entreprise}`, CSS_RAPPORT,
    barreHaut(env, `<span class="date">Rapport du ${esc(dateLongue(r.au))}</span>`) +
    `<main id="contenu">${hero}${sectionOuverts}${sectionClos}${sectionMemoire}${sectionMatin}${sectionEssai}</main>${pied}`, SCRIPT_RAPPORT,
    n ? `${chiffre} ${suite}, dans vos départements (${zone}). Liste, dates limites et exemple de mémoire technique.` : "");
}

export function pageSimple(env: Env, titre: string, texte: string): string {
  return gabarit(env, titre, CSS_RAPPORT, barreHaut(env) +
    `<main id="contenu"><section class="hero"><div class="conteneur"><div><h1 style="font-size:clamp(2.4rem,1.4rem + 4vw,4.2rem)">${esc(titre)}</h1>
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
.barre{background:var(--nuit);color:#fff}.barre .conteneur{display:flex;align-items:center;justify-content:space-between;min-height:56px}
.marque{display:flex;align-items:center;gap:.6rem;font:700 1.2rem/1 var(--titre)}
main{padding:1.6rem 0 4rem}
.alerte{background:#fff3cd;color:#6b4a00;border-radius:10px;padding:.8rem 1rem;font-weight:600;margin-bottom:1.2rem}
.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:1px;background:var(--trait);border-radius:12px;overflow:hidden}
.chiffres div{background:#fff;padding:1rem 1.1rem}.chiffres b{display:block;font:700 2rem/1.1 var(--titre)}.chiffres span{color:var(--gris);font-size:.9rem}
.colonnes{display:grid;gap:1.4rem;margin-top:1.4rem;align-items:start}
@media(min-width:1100px){.colonnes{grid-template-columns:380px 1fr}}
.boite{background:#fff;border-radius:12px;padding:1.2rem 1.3rem}
.boite h2{font-size:1.6rem;margin-bottom:.8rem}
.champ{display:grid;gap:.3rem;margin-bottom:.8rem;font-weight:600}.champ small{font-weight:400;color:var(--gris)}
.champ input,.champ select{font:inherit;font-weight:400;padding:.6rem .7rem;border:2px solid var(--trait);border-radius:8px;width:100%;background:#fff}
.champ input:focus,.champ select:focus{outline:none;border-color:var(--nuit2)}
.deux{display:grid;grid-template-columns:1fr 1fr;gap:0 .8rem}
.bouton.petit{min-height:40px;padding:0 .9rem;font-size:.92rem;border-radius:8px}
.bouton.gris{background:var(--beton);color:var(--encre)}.bouton.gris:hover{background:var(--trait)}
.prospect{display:grid;gap:.8rem;padding:1.1rem 0;border-top:1px solid var(--trait)}
.prospect:first-of-type{border-top:0;padding-top:0}
.ligne1{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem 1rem;align-items:baseline}
.ligne1 h3{font-size:1.45rem}.ligne1 .meta{color:var(--gris);font-size:.9rem}
.puce{display:inline-block;font-weight:600;font-size:.85rem;border-radius:999px;padding:.15rem .6rem}
.puce.pret{background:var(--vert-fond);color:var(--vert)}.puce.erreur{background:#fde8e8;color:#a3261b}.puce.attente{background:var(--orange-fond);color:var(--orange)}
.stats{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem;font-size:.95rem}.stats b{font-size:1.05rem}
.message{display:grid;gap:.5rem}
.message textarea{font:inherit;font-size:.9rem;line-height:1.45;width:100%;height:118px;padding:.6rem .7rem;border:1px solid var(--trait);border-radius:8px;background:var(--beton);resize:vertical}
.actions-p{display:flex;flex-wrap:wrap;gap:.5rem}
.actions-p form{margin:0}
.erreur-txt{color:#a3261b;font-size:.9rem}
table{width:100%;border-collapse:collapse;font-size:.93rem}th,td{text-align:left;padding:.55rem .4rem;border-bottom:1px solid var(--beton);vertical-align:top}
th{color:var(--gris);font-weight:600}.vide{color:var(--gris)}
`;

const SCRIPT_ADMIN = `
document.querySelectorAll('[data-copier]').forEach(function(b){b.addEventListener('click',function(){
var t=document.getElementById(b.getAttribute('data-copier'));t.select();
(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).catch(function(){document.execCommand('copy');})
.finally(function(){var x=b.textContent;b.textContent='Copié ✓';setTimeout(function(){b.textContent=x;},1500);});});});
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
<div class="actions-p">${msg ? `<button type="button" class="bouton bleu petit" data-copier="msg-${i}">Copier le message</button>` : ""}
${r ? `<a class="bouton gris petit" href="/admin/apercu/${esc(p.slug)}" target="_blank">Voir la page</a>` : ""}
<form method="post" action="/admin/prospects/${esc(p.slug)}/regenerer"><button class="bouton gris petit">Regénérer</button></form>
<form method="post" action="/admin/prospects/${esc(p.slug)}/supprimer" onsubmit="return confirm('Supprimer ${esc(p.entreprise).replace(/'/g, "")} ?')"><button class="bouton gris petit">Supprimer</button></form></div></article>`;
  }).join("");
  const demandes = d.demandes.map(x => `<tr><td>${esc(x.cree_le.slice(0, 16).replace("T", " "))}</td><td><a href="mailto:${esc(x.email)}">${esc(x.email)}</a></td>
<td>${esc(x.slug)}</td><td>${esc(x.message)}</td></tr>`).join("");
  const journal = d.journal.map(j => `<tr><td>${esc(j.time.slice(0, 16).replace("T", " "))}</td><td>${esc(j.niveau)}</td><td>${esc(j.message)}</td></tr>`).join("");
  const corps = `${barreHaut(env, `<span>Administration</span>`)}<main id="contenu"><div class="conteneur">
${d.configManquante.length ? `<p class="alerte">Configuration manquante : ${esc(d.configManquante.join(", "))}</p>` : ""}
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
<button class="bouton jaune relief" style="width:100%">Créer la page</button></form>
<section class="boite"><h2>Pages</h2>${cartes || `<p class="vide">Aucun prospect pour l'instant : remplissez le formulaire.</p>`}</section></div>
<div class="colonnes" style="grid-template-columns:1fr"><section class="boite"><h2>Demandes d'essai</h2>
<table><tr><th>Date</th><th>E-mail</th><th>Page</th><th>Message</th></tr>${demandes || `<tr><td colspan="4" class="vide">Aucune demande pour l'instant.</td></tr>`}</table></section>
<section class="boite"><h2>Journal</h2><table>${journal || `<tr><td class="vide">Rien à signaler.</td></tr>`}</table></section></div>
</div></main>`;
  return gabarit(env, "Administration", CSS_ADMIN, corps, SCRIPT_ADMIN);
}
