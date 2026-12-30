import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { PROFILE } from "../../data/profile";

const NAV_ITEMS = [
  { label: "WORK", href: "#work" },
  { label: "EXPERTISE", href: "#expertise" },
  { label: "ABOUT", href: "#about" },
  { label: "CONTACT", href: "#contact" },
];

export function Navbar({
  lowPower,
  onToggleLowPower,
  flashlight,
  onToggleFlashlight,
}: {
  lowPower: boolean;
  onToggleLowPower: () => void;
  flashlight: boolean;
  onToggleFlashlight: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () =>
      setScrolled(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "pointer-events-auto translate-y-0 bg-[#08090B]/88 opacity-100 backdrop-blur-xl"
          : "pointer-events-none -translate-y-4 opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-12">
        <a
          href="#hero"
          className="font-serif text-2xl font-semibold tracking-tight text-[#F3F0E9] transition-opacity hover:opacity-80"
          aria-label="S. S. Manikanda Prabu — Home"
        >
          {PROFILE.monogram.slice(0, -1)}
          <span className="text-[#C6A46A]">.</span>
        </a>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="editorial-link font-mono text-[11px] tracking-[0.24em] text-[#92949A] transition-colors hover:text-[#F3F0E9]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleFlashlight}
            aria-pressed={flashlight}
            className={`hidden rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.18em] transition-colors sm:inline-flex ${
              flashlight
                ? "border-[#C6A46A] text-[#C6A46A]"
                : "border-white/12 text-[#92949A] hover:border-[#C6A46A]/60 hover:text-[#F3F0E9]"
            }`}
            title="Toggle Flashlight mode (Esc to turn off)"
          >
            {flashlight ? "FLASHLIGHT: ON" : "FLASHLIGHT: OFF"}
          </button>

          <button
            type="button"
            onClick={onToggleLowPower}
            className="hidden rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#92949A] transition-colors hover:border-[#C6A46A]/60 hover:text-[#F3F0E9] sm:inline-flex"
            title="Toggle 3D WebGL scene"
          >
            {lowPower ? "3D: ECO" : "3D: LIVE"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-[#F3F0E9] md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Hairline border + live scroll progress */}
      <div className="relative h-px w-full bg-white/[0.08]">
        <motion.div
          className="h-full origin-left bg-[#C6A46A]"
          style={{ scaleX }}
        />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="border-b border-white/12 bg-[#08090B]/95 px-6 py-8 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-6">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-serif text-3xl tracking-wide text-[#F3F0E9] transition-colors hover:text-[#C6A46A]"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  onToggleFlashlight();
                  setMobileOpen(false);
                }}
                aria-pressed={flashlight}
                className={`mt-2 w-fit rounded-full border px-4 py-2 font-mono text-[11px] tracking-[0.2em] transition-colors ${
                  flashlight
                    ? "border-[#C6A46A] text-[#C6A46A]"
                    : "border-white/12 text-[#92949A]"
                }`}
              >
                {flashlight ? "FLASHLIGHT: ON" : "FLASHLIGHT: OFF"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
