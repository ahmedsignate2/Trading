import { motion } from "framer-motion";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { EXEMPLE_MAIL, QUESTIONS, SERVICE } from "../donnees";

const EASE = [0.16, 1, 0.3, 1] as const;
const titre = "text-4xl font-medium leading-[1.08] tracking-tight text-gray-900 md:text-6xl";
const surtitre = "text-xs font-bold uppercase tracking-[0.2em] text-gray-400";

const ETAPES = [
  {
    t: "Vous décrivez votre entreprise",
    d: "Votre métier en une phrase, vos départements, la taille de chantier que vous pouvez prendre. Cinq minutes, par écrit, une seule fois.",
  },
  {
    t: "Chaque nuit, tout est lu",
    d: "Les quelque 1 500 avis publiés chaque semaine au BOAMP sont lus en entier. Chacun reçoit un score sur 100 selon votre métier, votre zone et votre taille.",
  },
  {
    t: "À 7 h, un e-mail court",
    d: "Les marchés retenus, avec l'acheteur, le montant, la date limite, la raison du choix et le lien vers l'avis officiel. Deux minutes de lecture.",
  },
];

export function Fonctionnement() {
  return (
    <section id="fonctionnement" className="relative rounded-t-[2.5rem] bg-white px-6 py-24 shadow-[0_-20px_60px_rgba(0,0,0,0.06)] md:px-12 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className={surtitre}>Fonctionnement</p>
          <h2 className={`${titre} mt-5`}>Le BOAMP lu pour vous, chaque nuit.</h2>
          <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-gray-500">
            Pour les peintres, plombiers, électriciens, maçons, couvreurs et menuisiers qui veulent répondre aux marchés publics sans passer leurs matinées à chercher.
          </p>
        </div>
        <ol className="border-t border-gray-200">
          {ETAPES.map((e, i) => (
            <motion.li
              key={e.t}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.1 }}
              className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-gray-200 py-8"
            >
              <span className="text-3xl font-medium text-gray-300">{i + 1}</span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-gray-900">{e.t}</h3>
                <p className="mt-2 font-light leading-relaxed text-gray-500">{e.d}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Exemple() {
  return (
    <section id="exemple" className="bg-gray-50 px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className={surtitre}>Exemple</p>
          <h2 className={`${titre} mt-5`}>Ce que vous recevez à 7 h.</h2>
          <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-gray-500">
            Pour une entreprise de couverture et de menuiserie. Les trois marchés ont réellement été publiés au BOAMP la semaine du 7 décembre 2026.
          </p>
          <p className="mt-4 text-sm text-gray-400">Les scores sont donnés à titre d'illustration.</p>
        </div>

        <motion.article
          initial={{ opacity: 0, y: 60, rotate: 1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.1, ease: EASE }}
          aria-label="Exemple d'e-mail du matin"
          className="overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgba(0,0,0,0.08)]"
        >
          <header className="flex items-center gap-4 border-b border-gray-100 px-6 py-5 md:px-8">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#0a0a0a] text-white">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-gray-400">De : {SERVICE} · 07:00</p>
              <p className="truncate font-semibold text-gray-900">3 marchés pour vous ce matin</p>
            </div>
          </header>
          <ul className="divide-y divide-gray-100 px-6 md:px-8">
            {EXEMPLE_MAIL.map((m) => (
              <li key={m.url} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-5">
                <span className="row-span-3 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-900">{m.score}</span>
                <a href={m.url} target="_blank" rel="noopener" className="font-semibold leading-snug text-gray-900 underline decoration-gray-200 underline-offset-4 transition-colors hover:decoration-gray-900">
                  {m.objet}
                </a>
                <p className="text-sm text-gray-500">{m.acheteur} · {m.lieu}</p>
                <p className="text-sm text-gray-500">
                  <span className="font-semibold text-gray-900">{m.montant}</span> · réponse avant le {m.limite}
                </p>
              </li>
            ))}
          </ul>
        </motion.article>
      </div>
    </section>
  );
}

export function Memoire() {
  return (
    <section id="memoire" className="bg-white px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto grid max-w-6xl items-start gap-14 lg:grid-cols-2">
        <div className="lg:sticky lg:top-32">
          <p className={surtitre}>Mémoire technique</p>
          <h2 className={`${titre} mt-5`}>Le premier jet, déjà écrit.</h2>
          <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-gray-500">
            Pour un marché qui vous intéresse, un mémoire technique est rédigé à partir de l'avis de l'acheteur. Vous complétez, vous relisez, vous déposez : quelques heures au lieu de plusieurs jours.
          </p>
          <ul className="mt-8 grid gap-3 text-gray-700">
            {["Il reprend les besoins de l'acheteur avec ses mots", "Les passages à compléter sont surlignés", "Aucune information sur votre entreprise n'est inventée"].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 flex-none text-gray-900" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <motion.article
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.1, ease: EASE }}
          className="exemple rounded-3xl border border-gray-100 bg-white p-8 shadow-[0_30px_80px_rgba(0,0,0,0.07)] md:p-12"
          aria-label="Extrait d'un exemple de mémoire technique"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Extrait · exemple</p>
          <h3 className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-gray-900">Entretien et réparation des toitures du patrimoine communal</h3>
          <h4 className="mt-8 font-semibold text-gray-900">1. Compréhension du besoin</h4>
          <p className="mt-3 font-light leading-relaxed text-gray-600">
            La commune souhaite maintenir en bon état les toitures de ses bâtiments, avec des interventions programmées et des dépannages en cas de fuite. Notre entreprise interviendra sous{" "}
            <mark className="rounded bg-yellow-100 px-1 text-gray-900">[délai d'intervention en urgence]</mark> après signalement.
          </p>
          <h4 className="mt-8 font-semibold text-gray-900">2. Moyens humains et matériels</h4>
          <p className="mt-3 font-light leading-relaxed text-gray-600">
            L'équipe affectée au marché compte <mark className="rounded bg-yellow-100 px-1 text-gray-900">[nombre de couvreurs]</mark> couvreurs, encadrés par{" "}
            <mark className="rounded bg-yellow-100 px-1 text-gray-900">[nom et fonction du chef de chantier]</mark>. Les travaux en hauteur sont réalisés avec{" "}
            <mark className="rounded bg-yellow-100 px-1 text-gray-900">[équipements de sécurité : nacelle, échafaudage…]</mark>.
          </p>
          <h4 className="mt-8 font-semibold text-gray-900">3. Références</h4>
          <p className="mt-3 font-light leading-relaxed text-gray-600">
            <mark className="rounded bg-yellow-100 px-1 text-gray-900">[trois chantiers comparables : client, année, montant]</mark>
          </p>
        </motion.article>
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section id="questions" className="bg-gray-50 px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto max-w-3xl">
        <p className={surtitre}>Questions</p>
        <h2 className={`${titre} mt-5`}>Avant de commencer.</h2>
        <div className="mt-12 divide-y divide-gray-200 border-y border-gray-200">
          {QUESTIONS.map((x) => (
            <details key={x.q} className="group py-2">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                {x.q}
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-white text-gray-900 shadow-sm transition-transform duration-300 group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="pb-6 pr-12 font-light leading-relaxed text-gray-600">{x.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Essai() {
  const etat = new URLSearchParams(window.location.search).get("essai");
  const champ = "w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-base text-white placeholder:text-gray-500 transition-colors focus:border-white/40 focus:outline-none";

  return (
    <section id="essai" className="bg-[#0a0a0a] px-6 py-24 text-white md:px-12 md:py-32">
      <div className="mx-auto grid max-w-6xl items-start gap-14 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Essai gratuit</p>
          <h2 className="mt-5 text-4xl font-medium leading-[1.08] tracking-tight md:text-6xl">30 jours pour juger sur pièces.</h2>
          <ul className="mt-10 grid gap-4 text-lg font-light text-gray-300">
            {["Sans engagement", "Sans carte bancaire", "Un premier mémoire technique offert", "Tout par écrit, aucun appel"].map((t) => (
              <li key={t} className="flex items-center gap-4">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-white/10">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {etat === "ok" ? (
          <div role="status" className="rounded-3xl bg-white/5 p-8 md:p-10">
            <p className="text-2xl font-medium">Merci, c'est noté.</p>
            <p className="mt-4 font-light leading-relaxed text-gray-300">
              Vous recevrez sous 24 heures un e-mail pour confirmer vos critères. Votre premier e-mail de marchés arrive le lendemain matin, à 7 h.
            </p>
          </div>
        ) : (
          <form
            method="post"
            action="/essai"
            className="grid gap-5 rounded-3xl bg-white/5 p-6 md:p-10"
            onSubmit={(e) => {
              const b = e.currentTarget.querySelector("button[type=submit]");
              if (b?.getAttribute("aria-busy") === "true") { e.preventDefault(); return; }
              b?.setAttribute("aria-busy", "true");
              if (b) b.textContent = "Envoi en cours…";
            }}
          >
            {etat === "erreur" && (
              <p role="alert" className="rounded-2xl bg-red-500/15 px-5 py-4 text-sm text-red-200">
                Vérifiez votre adresse e-mail et indiquez votre métier.
              </p>
            )}
            <label className="grid gap-2 text-sm font-semibold">
              Adresse e-mail
              <input className={champ} type="email" name="email" required maxLength={200} autoComplete="email" inputMode="email" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Votre métier
              <input className={champ} name="metier" required maxLength={200} placeholder="Ex. couverture et zinguerie" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Vos départements <span className="font-normal text-gray-400">(facultatif)</span>
              <input className={champ} name="departements" maxLength={200} placeholder="Ex. 59, 62, 80" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Une précision ? <span className="font-normal text-gray-400">(facultatif)</span>
              <textarea className={`${champ} min-h-[110px] resize-y`} name="message" maxLength={1000} placeholder="Taille de chantier, types d'acheteurs…" />
            </label>
            <label className="absolute -left-[5000px]" aria-hidden="true">
              Ne pas remplir
              <input type="text" name="site" tabIndex={-1} autoComplete="off" />
            </label>
            <button
              type="submit"
              className="mt-2 inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-white px-8 text-[11px] font-bold uppercase tracking-widest text-black transition-colors duration-300 hover:bg-gray-200"
            >
              Démarrer mon essai gratuit
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="text-sm text-gray-500">
              Votre adresse sert uniquement à vous envoyer les marchés. Désinscription en un clic.{" "}
              <a href="/mentions-legales#donnees" className="underline underline-offset-4 hover:text-white">Données personnelles</a>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

export function PiedDePage() {
  return (
    <footer className="bg-[#0a0a0a] px-6 pb-12 text-sm text-gray-500 md:px-12">
      <div className="mx-auto grid max-w-6xl gap-4 border-t border-white/10 pt-10 md:grid-cols-[1fr_auto]">
        <p className="max-w-2xl leading-relaxed">
          Source : avis du Bulletin officiel des annonces des marchés publics (BOAMP), données ouvertes de la DILA. Le tri, les scores et les mémoires sont produits automatiquement : vérifiez toujours l'avis officiel et le dossier de consultation avant de répondre.
        </p>
        <div className="grid gap-3 md:justify-items-end">
          <p className="font-bold uppercase tracking-[0.2em] text-gray-400">{SERVICE}</p>
          <p>
            <a href="/mentions-legales" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-white">Mentions légales</a>
            <span aria-hidden="true"> · </span>
            <a href="mailto:support@kalyxwallet.com" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-white">support@kalyxwallet.com</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
