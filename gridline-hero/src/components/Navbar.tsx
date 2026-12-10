import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

const LINKS = ["Home", "About", "Services", "Portfolio", "Blog", "Contact"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed left-1/2 z-50 -translate-x-1/2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled ? "top-0 w-[95%] pt-6 md:w-[80%] max-w-5xl" : "top-0 w-full pt-8"
      }`}
    >
      <nav
        aria-label="Main"
        className={`flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled
            ? "rounded-full border border-white/50 bg-white/40 py-2 pl-8 pr-2 shadow-[0_8px_32px_rgba(0,0,0,0.08)] backdrop-blur-xl"
            : "border border-transparent bg-transparent px-6 md:px-12"
        }`}
      >
        <a href="#home" className="text-sm font-bold tracking-[0.3em] text-gray-900">
          GRIDLINE
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <li key={link}>
              <a
                href={`#${link.toLowerCase()}`}
                className="text-xs font-semibold uppercase tracking-wider text-gray-800 transition-colors duration-200 hover:text-black"
              >
                {link}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          aria-label="Open menu"
          className={`flex h-12 w-12 items-center justify-center rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 hover:scale-105 hover:bg-gray-50 ${
            scrolled ? "bg-white/80" : "bg-white"
          }`}
        >
          <Menu className="h-5 w-5 text-gray-900" aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
