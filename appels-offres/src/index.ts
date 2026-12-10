// Point d'entrée du Worker « appels-offres ».
//  - scheduled (chaque minute) : lit les annonces du BOAMP, génère les rapports en attente
//  - GET /r/<slug>            : page publique « marchés ratés » d'un prospect
//  - POST /r/<slug>/essai     : demande d'essai gratuit (alerte Telegram)
//  - POST /essai              : demande d'essai depuis la page d'accueil (site/, servie en fichiers statiques)
//  - /admin                   : espace d'administration (mot de passe)
import { initialiser, historiquePret, journaliser, lireEtat, synchroniser, traiterFile } from "./moteur";
import { DonneesAdmin, pageAdmin, pageRapport, pageSimple } from "./pages";
import type { Env, Prospect, Rapport } from "./types";
import PJS_400 from "./polices/plus-jakarta-sans-latin-400-normal.woff2";
import PJS_600 from "./polices/plus-jakarta-sans-latin-600-normal.woff2";
import PJS_700 from "./polices/plus-jakarta-sans-latin-700-normal.woff2";
import PJS_800 from "./polices/plus-jakarta-sans-latin-800-normal.woff2";

// Polices hébergées par le Worker (aucun appel à Google Fonts).
const POLICES: Record<string, Uint8Array> = {
  "plus-jakarta-sans-latin-400-normal.woff2": PJS_400, "plus-jakarta-sans-latin-600-normal.woff2": PJS_600,
  "plus-jakarta-sans-latin-700-normal.woff2": PJS_700, "plus-jakarta-sans-latin-800-normal.woff2": PJS_800,
};

const ENTETES = {
  "Cache-Control": "no-store", "X-Frame-Options": "DENY", "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow",
};
const html = (corps: string, status = 200) =>
  new Response(corps, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...ENTETES } });
const rediriger = (vers: string) => new Response(null, { status: 303, headers: { Location: vers, ...ENTETES } });

async function telegram(env: Env, texte: string) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  try {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: texte.slice(0, 4000), disable_web_page_preview: true }),
    });
  } catch (e) { console.error("Telegram", e); }
}

function memeSecret(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  return ea.byteLength === eb.byteLength && crypto.subtle.timingSafeEqual(ea, eb);
}
function autorise(req: Request, env: Env): boolean {
  const pw = env.ADMIN_PASSWORD ?? "";
  const h = req.headers.get("Authorization") ?? "";
  if (pw.length < 8 || !h.startsWith("Basic ")) return false;
  try { return memeSecret(atob(h.slice(6)).split(":").slice(1).join(":"), pw); } catch { return false; }
}

/** Adresse publique non devinable : nom lisible + suffixe aléatoire. */
export function creerSlug(entreprise: string): string {
  const base = entreprise.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "entreprise";
  const alea = [...crypto.getRandomValues(new Uint8Array(5))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
  return `${base}-${alea}`;
}

const liste = (s: unknown) =>
  String(s ?? "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean).slice(0, 40);

async function creerProspect(req: Request, env: Env): Promise<Response> {
  const f = await req.formData();
  const entreprise = String(f.get("entreprise") ?? "").trim().slice(0, 120);
  const metier = String(f.get("metier") ?? "").trim().slice(0, 400);
  const mots = liste(f.get("mots_cles"));
  const departements = liste(f.get("departements")).map(d => d.toUpperCase().padStart(2, "0")).filter(d => /^(\d{2,3}|2A|2B)$/.test(d));
  if (!entreprise || !metier || !mots.length || !departements.length) {
    return html(pageSimple(env, "Formulaire incomplet", "Entreprise, métier, mots-clés et départements (ex. 69, 38) sont obligatoires."), 400);
  }
  const type = String(f.get("types") ?? "");
  const montant = parseFloat(String(f.get("montant_max") ?? ""));
  await env.DB.prepare(`INSERT INTO prospects (slug, entreprise, ville, metier, mots_cles, exclusions, departements, types,
      montant_max, contact, statut, cree_le) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'a_generer', ?)`)
    .bind(creerSlug(entreprise), entreprise, String(f.get("ville") ?? "").trim().slice(0, 80) || null, metier,
      JSON.stringify(mots), JSON.stringify(liste(f.get("exclusions"))), JSON.stringify(departements),
      JSON.stringify(["TRAVAUX", "SERVICES", "FOURNITURES"].includes(type) ? [type] : []),
      Number.isFinite(montant) && montant > 0 ? montant : null,
      String(f.get("contact") ?? "").trim().slice(0, 200) || null, new Date().toISOString())
    .run();
  return rediriger("/admin");
}

async function admin(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.method === "POST") {
    // Les formulaires ne sont acceptés que depuis l'espace d'administration lui-même.
    const origine = req.headers.get("Origin");
    if (origine && origine !== url.origin) return new Response("interdit", { status: 403 });
    if (url.pathname === "/admin/prospects") return creerProspect(req, env);
    const m = /^\/admin\/prospects\/([a-z0-9-]+)\/(regenerer|supprimer)$/.exec(url.pathname);
    if (m) {
      if (m[2] === "supprimer") await env.DB.prepare("DELETE FROM prospects WHERE slug = ?").bind(m[1]).run();
      else await env.DB.prepare("UPDATE prospects SET statut = 'a_generer', erreur = NULL WHERE slug = ?").bind(m[1]).run();
      return rediriger("/admin");
    }
    return new Response("introuvable", { status: 404 });
  }
  const apercu = /^\/admin\/apercu\/([a-z0-9-]+)$/.exec(url.pathname);
  if (apercu) {
    const p = await env.DB.prepare("SELECT * FROM prospects WHERE slug = ?").bind(apercu[1]).first<Prospect>();
    if (!p?.rapport) return html(pageSimple(env, "Pas encore prêt", "Le rapport n'est pas encore généré."), 404);
    return html(pageRapport(env, p, JSON.parse(p.rapport), "#essai"));
  }
  if (url.pathname !== "/admin") return new Response("introuvable", { status: 404 });
  const manquant = [
    !env.ANTHROPIC_API_KEY && "ANTHROPIC_API_KEY", !env.PUBLIC_URL && "PUBLIC_URL",
    !(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) && "TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID (alertes)",
  ].filter(Boolean) as string[];
  const d: DonneesAdmin = {
    prospects: (await env.DB.prepare("SELECT * FROM prospects ORDER BY cree_le DESC LIMIT 200").all<Prospect>()).results,
    demandes: (await env.DB.prepare("SELECT * FROM demandes ORDER BY id DESC LIMIT 50").all<any>()).results,
    journal: (await env.DB.prepare("SELECT * FROM journal ORDER BY id DESC LIMIT 20").all<any>()).results,
    nbAvis: (await env.DB.prepare("SELECT COUNT(*) AS n FROM avis").first<{ n: number }>())?.n ?? 0,
    curseur: await lireEtat(env, "sync"),
    historiquePret: await historiquePret(env),
    configManquante: manquant,
  };
  return html(pageAdmin(env, d));
}

/** Demande d'essai envoyée depuis la page d'accueil (dossier site/, servi en fichiers statiques). */
async function essaiSite(req: Request, env: Env, url: URL, ctx: ExecutionContext): Promise<Response> {
  const origine = req.headers.get("Origin");
  if (origine && origine !== url.origin) return new Response("interdit", { status: 403 });
  const f = await req.formData();
  if (String(f.get("site") ?? "")) return rediriger("/?essai=ok#essai"); // robot : on ignore
  const champ = (n: string, max: number) => String(f.get(n) ?? "").trim().slice(0, max);
  const email = champ("email", 200), metier = champ("metier", 200), deps = champ("departements", 200), precision = champ("message", 1000);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !metier) return rediriger("/?essai=erreur#essai");
  const depuis = new Date(Date.now() - 3600_000).toISOString();
  const limite = await env.DB.prepare("SELECT COUNT(*) AS total, SUM(email = ?) AS meme FROM demandes WHERE slug = 'site' AND cree_le > ?")
    .bind(email, depuis).first<{ total: number; meme: number | null }>();
  if ((limite?.total ?? 0) < 30 && (limite?.meme ?? 0) < 3) {
    const message = [`Métier : ${metier}`, deps && `Départements : ${deps}`, precision].filter(Boolean).join(" · ");
    await env.DB.prepare("INSERT INTO demandes (slug, email, message, cree_le) VALUES ('site', ?, ?, ?)")
      .bind(email, message, new Date().toISOString()).run();
    ctx.waitUntil(telegram(env, `🎉 Demande d'essai depuis le site\n${email}\n${message}`));
  }
  return rediriger("/?essai=ok#essai");
}

async function publique(req: Request, env: Env, url: URL, ctx: ExecutionContext): Promise<Response> {
  const m = /^\/r\/([a-z0-9-]+)(\/essai)?$/.exec(url.pathname);
  if (!m) return html(pageSimple(env, "Page introuvable", "Vérifiez le lien reçu."), 404);
  const p = await env.DB.prepare("SELECT * FROM prospects WHERE slug = ?").bind(m[1]).first<Prospect>();
  if (!p?.rapport) return html(pageSimple(env, "Page introuvable", "Ce lien n'est pas ou plus valable."), 404);
  const r: Rapport = JSON.parse(p.rapport);

  if (m[2] && req.method === "POST") {
    const f = await req.formData();
    if (String(f.get("site") ?? "")) return rediriger(`/r/${p.slug}/essai`); // robot : on ignore
    const email = String(f.get("email") ?? "").trim().slice(0, 200);
    const message = String(f.get("message") ?? "").trim().slice(0, 1000);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return html(pageSimple(env, "Adresse invalide", "Revenez en arrière et vérifiez votre adresse e-mail."), 400);
    const recentes = await env.DB.prepare("SELECT COUNT(*) AS n FROM demandes WHERE slug = ? AND cree_le > ?")
      .bind(p.slug, new Date(Date.now() - 3600_000).toISOString()).first<{ n: number }>();
    if ((recentes?.n ?? 0) < 5) {
      await env.DB.prepare("INSERT INTO demandes (slug, email, message, cree_le) VALUES (?, ?, ?, ?)")
        .bind(p.slug, email, message, new Date().toISOString()).run();
      ctx.waitUntil(telegram(env, `🎉 Demande d'essai : ${p.entreprise}\n${email}${message ? `\n« ${message} »` : ""}`));
    }
    return rediriger(`/r/${p.slug}/essai`);
  }
  if (m[2]) return html(pageSimple(env, "Merci, c'est noté !",
    "Vous recevrez sous 24 heures un e-mail pour activer votre essai gratuit de 30 jours. Aucune démarche de plus n'est nécessaire."));

  // Vue de la page : compteur + alerte (au plus une par heure et par prospect).
  const maintenant = new Date().toISOString();
  const alerte = !p.derniere_vue || Date.parse(p.derniere_vue) < Date.now() - 3600_000;
  await env.DB.prepare("UPDATE prospects SET vues = vues + 1, derniere_vue = ? WHERE slug = ?").bind(maintenant, p.slug).run();
  if (alerte) ctx.waitUntil(telegram(env, `👀 ${p.entreprise} ouvre sa page (${p.vues + 1}e visite) — ${r.marches.length} marchés.`));
  return html(pageRapport(env, p, r, `/r/${p.slug}/essai`));
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/healthz") return new Response("ok");
    if (url.pathname.startsWith("/polices/")) {
      const f = POLICES[url.pathname.slice(9)];
      return f ? new Response(f, { headers: { "Content-Type": "font/woff2", "Cache-Control": "public, max-age=31536000, immutable",
        "Access-Control-Allow-Origin": "*" } }) : new Response("introuvable", { status: 404 });
    }
    if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n");
    try {
      await initialiser(env);
      if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
        if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 8) {
          return new Response("Administration désactivée : ajoutez le secret ADMIN_PASSWORD (8 caractères min).", { status: 503 });
        }
        if (!autorise(req, env)) {
          return new Response("Authentification requise", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Appels d\'offres", charset="UTF-8"' } });
        }
        return await admin(req, env, url);
      }
      if (url.pathname === "/essai" && req.method === "POST") return await essaiSite(req, env, url, ctx);
      if (url.pathname === "/") return html(pageSimple(env, env.NOM_SERVICE || "Veille Marchés Publics",
        "Les marchés publics de votre métier, chaque matin dans votre boîte mail."));
      return await publique(req, env, url, ctx);
    } catch (e) {
      console.error(e);
      return html(pageSimple(env, "Erreur", "Une erreur est survenue, réessayez dans un instant."), 500);
    }
  },

  async scheduled(_c: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
    await initialiser(env);
    try {
      await synchroniser(env);
    } catch (e) {
      // Une coupure du BOAMP n'empêche pas la génération des rapports.
      await journaliser(env, "erreur", "Synchronisation BOAMP : " + (e instanceof Error ? e.message : String(e)));
    }
    await traiterFile(env, msg => telegram(env, msg));
  },
};
