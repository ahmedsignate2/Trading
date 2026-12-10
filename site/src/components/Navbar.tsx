import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { LIENS, SERVICE } from "../donnees";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOuvert(false); bouton.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ouvert]);

  return (
    <header
      className={`fixed left-1/2 top-0 z-50 -translate-x-1/2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled ? "w-[95%] pt-6 md:w-[80%] max-w-5xl" : "w-full pt-8"
      }`}
    >
      <nav
        aria-label="Navigation principale"
        className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled || ouvert
            ? "rounded-[1.75rem] border border-white/50 bg-white/60 py-2 pl-6 pr-2 shadow-[0_8px_32px_rgba(0,0,0,0.08)] backdrop-blur-xl md:pl-8"
            : "border border-transparent bg-transparent px-6 md:px-12"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <a href="#accueil" className="text-[11px] font-bold uppercase tracking-[0.25em] text-gray-900 md:text-xs">
            {SERVICE}
          </a>

          <ul className="hidden items-center gap-7 lg:flex">
            {LIENS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-xs font-semibold uppercase tracking-wider text-gray-800 transition-colors duration-200 hover:text-black">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href="#essai"
              className="hidden rounded-full bg-[#0a0a0a] px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-gray-800 md:inline-flex"
            >
              Essai gratuit
            </a>
            <button
              ref={bouton}
              type="button"
              onClick={() => setOuvert((o) => !o)}
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              className={`flex h-12 w-12 items-center justify-center rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 hover:scale-105 hover:bg-gray-50 lg:hidden ${
                scrolled ? "bg-white/80" : "bg-white"
              }`}
            >
              {ouvert ? <X className="h-5 w-5 text-gray-900" aria-hidden="true" /> : <Menu className="h-5 w-5 text-gray-900" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {ouvert && <ul id="menu-mobile" className="grid gap-1 pb-4 pt-4 lg:hidden">
          {[...LIENS, { href: "#essai", label: "Essai gratuit" }].map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOuvert(false)}
                className="flex min-h-[44px] items-center text-sm font-semibold uppercase tracking-wider text-gray-800 hover:text-black"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>}
      </nav>
    </header>
  );
}
