import { motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const reveal = (delay: number) => ({
  initial: { y: 50, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 1.1, ease: EASE, delay },
});

const STATS = [
  { value: "200+", label: "Projects" },
  { value: "98%", label: "Clients Satisfied" },
  { value: "15+", label: "Awards Won" },
];

export default function Hero() {
  return (
    <section id="home" className="relative flex h-screen min-h-[640px] flex-col justify-between p-6 pt-32 md:p-12 md:pt-32">
      {/* Mobile only: keeps the copy readable where the sculpture passes behind it. */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/80 to-transparent md:hidden" aria-hidden="true" />
      <div className="flex max-w-2xl flex-1 flex-col justify-center">
        <motion.p {...reveal(0.2)} className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
          Designing the Future
        </motion.p>

        <motion.h1
          {...reveal(0.3)}
          className="mt-6 text-6xl font-medium leading-[1.05] tracking-tight text-gray-900 md:text-8xl"
        >
          Where Vision
          <br />
          Meets Design.
        </motion.h1>

        <motion.p {...reveal(0.4)} className="mt-8 max-w-sm text-lg font-light leading-relaxed text-gray-500 md:text-xl">
          We craft digital experiences that inspire, engage, and elevate your brand.
        </motion.p>

        <motion.div {...reveal(0.5)} className="mt-10 flex flex-wrap items-center gap-8">
          <a
            href="#portfolio"
            className="inline-flex items-center gap-3 rounded-full bg-[#0a0a0a] px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-gray-800"
          >
            Explore Our Work
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button type="button" className="group flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
              <Play className="ml-0.5 h-4 w-4 fill-black text-black" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-900">Watch Intro</span>
          </button>
        </motion.div>
      </div>

      <motion.dl {...reveal(0.8)} className="flex items-center gap-6 pb-4 md:gap-10">
        {STATS.map((s, i) => (
          <div key={s.label} className="flex items-center gap-6 md:gap-10">
            {i > 0 && <span className="h-8 w-px bg-gray-200" aria-hidden="true" />}
            <div className="flex flex-col-reverse">
              <dt className="mt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-gray-400">{s.label}</dt>
              <dd className="text-3xl font-medium text-gray-900">{s.value}</dd>
            </div>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}
