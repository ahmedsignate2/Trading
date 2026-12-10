import { useEffect, useState } from "react";
import { ReactLenis } from "@studio-freight/react-lenis";
import { MotionConfig } from "framer-motion";
import { Pause, Play } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import { Essai, Exemple, Fonctionnement, Memoire, PiedDePage, Questions } from "./components/Sections";
import ThreeCanvas from "./components/ThreeCanvas";

/** Follows the user's "reduce motion" system setting. */
function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export default function App() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(reduced);
  useEffect(() => setPaused(reduced), [reduced]);

  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: !reduced }}>
      <MotionConfig reducedMotion="user">
        <a href="#accueil" className="fixed left-4 top-[-4rem] z-[60] rounded-full bg-black px-5 py-3 text-sm font-semibold text-white focus:top-4">
          Aller au contenu
        </a>
        <main id="contenu" className="relative min-h-screen w-full">
          <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
            <ThreeCanvas paused={paused} />
          </div>

          <div className="relative z-10 flex flex-col">
            <Navbar />
            <Hero />
            <Fonctionnement />
            <Exemple />
            <Memoire />
            <Questions />
            <Essai />
            <PiedDePage />
          </div>

          {/* The sculpture moves on its own indefinitely: offer a way to stop it (WCAG 2.2.2). */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? "Relancer l'animation" : "Mettre l'animation en pause"}
            className="fixed right-5 top-28 z-50 flex h-11 w-11 items-center justify-center gap-2 rounded-full md:bottom-5 md:top-auto md:w-auto md:px-4 border border-white/60 bg-white/60 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 shadow-[0_4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl transition-colors duration-200 hover:text-black"
          >
            {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className="hidden md:inline" aria-hidden="true">{paused ? "Relancer" : "Pause"}</span>
          </button>
        </main>
      </MotionConfig>
    </ReactLenis>
  );
}
