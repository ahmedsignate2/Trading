import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CHIFFRES } from "../donnees";

const EASE = [0.16, 1, 0.3, 1] as const;
const reveal = (delay: number) => ({
  initial: { y: 50, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 1.1, ease: EASE, delay },
});

export default function Hero() {
  return (
    <section id="accueil" className="relative flex min-h-screen flex-col justify-between p-6 pt-32 md:p-12 md:pt-32">
      {/* Mobile : garde le texte lisible quand la sculpture passe derrière. */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/80 to-transparent md:hidden" aria-hidden="true" />

      <div className="flex max-w-2xl flex-1 flex-col justify-center py-8">
        <motion.p {...reveal(0.2)} className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
          Appels d'offres publics · Entreprises du BTP
        </motion.p>

        <motion.h1 {...reveal(0.3)} className="mt-6 text-[3.25rem] font-medium leading-[1.05] tracking-tight text-gray-900 sm:text-6xl md:text-8xl">
          Vos marchés publics,
          <br />
          chaque matin.
        </motion.h1>

        <motion.p {...reveal(0.4)} className="mt-8 max-w-md text-lg font-light leading-relaxed text-gray-500 md:text-xl">
          Chaque nuit, tous les appels d'offres publiés au BOAMP sont lus et triés pour votre métier, vos départements et la taille de vos chantiers. À 7 h, vous recevez ceux qui valent la peine.
        </motion.p>

        <motion.div {...reveal(0.5)} className="mt-10 flex flex-wrap items-center gap-8">
          <a
            href="#essai"
            className="inline-flex items-center gap-3 rounded-full bg-[#0a0a0a] px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-gray-800"
          >
            Essai gratuit 30 jours
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a href="#exemple" className="group flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
              <ArrowDown className="h-4 w-4 text-black" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-900">Voir un exemple d'e-mail</span>
          </a>
        </motion.div>
      </div>

      <motion.div {...reveal(0.8)} className="pb-4">
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-4 md:gap-x-10">
          {CHIFFRES.map((c, i) => (
            <div key={c.label} className="flex items-center gap-6 md:gap-10">
              {i > 0 && <span className="hidden h-8 w-px bg-gray-200 sm:block" aria-hidden="true" />}
              <div className="flex max-w-[11rem] flex-col-reverse">
                <dt className="mt-1 text-[9px] font-bold uppercase leading-snug tracking-[0.15em] text-gray-400">{c.label}</dt>
                <dd className="text-3xl font-medium text-gray-900">{c.valeur}</dd>
              </div>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[10px] text-gray-400">Moyennes des avis publiés au BOAMP du 4 novembre au 9 décembre 2026.</p>
      </motion.div>
    </section>
  );
}
