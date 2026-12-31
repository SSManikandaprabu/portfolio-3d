import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { PROFILE } from "../../data/profile";
import { ParticleNameCanvas } from "./ParticleNameCanvas";

const footerLabel: CSSProperties = {
  fontSize: "10px",
  fontWeight: 500,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: "rgba(243,240,233,0.58)",
  fontFamily: "'JetBrains Mono', monospace",
  textDecoration: "none",
};

const DOCK_ITEMS = [
  { key: "home", label: "Index", href: "#front" },
  { key: "work", label: "Work", href: "#work" },
  { key: "expertise", label: "Expertise", href: "#expertise" },
  { key: "about", label: "About", href: "#about" },
  { key: "contact", label: "Contact", href: "#contact" },
];

export function FrontLoadHero({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const [active, setActive] = useState("home");

  const handleDockClick = (key: string, href: string) => {
    setActive(key);
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      id="front"
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        minHeight: "600px",
        overflow: "hidden",
        background:
          "radial-gradient(ellipse 80% 68% at 50% 42%, #1E102C 0%, #0E0715 54%, #060309 100%)",
      }}
    >
      {/* Subtle architectural perspective grid fading at the edges */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)",
          backgroundSize: "76px 76px",
          maskImage:
            "radial-gradient(ellipse 72% 62% at 50% 46%, rgba(0,0,0,0.85) 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 62% at 50% 46%, rgba(0,0,0,0.85) 0%, transparent 78%)",
        }}
      />

      {/* Slowly breathing multi-tone aurora halo behind the particle text */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [1, 1.07, 1],
                opacity: [0.85, 1, 0.85],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : { duration: 10, repeat: Infinity, ease: "easeInOut" }
        }
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 38% 30% at 26% 36%, rgba(255, 214, 122, 0.16) 0%, transparent 70%), radial-gradient(ellipse 42% 34% at 50% 38%, rgba(255, 112, 184, 0.16) 0%, transparent 70%), radial-gradient(ellipse 38% 30% at 74% 34%, rgba(196, 181, 253, 0.16) 0%, transparent 72%)",
        }}
      />

      {/* Delicate celestial concentric rings behind the name */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2"
      >
        <div
          className="h-[340px] w-[340px] rounded-full border border-white/[0.045] sm:h-[520px] sm:w-[520px]"
          style={{
            boxShadow: "inset 0 0 80px rgba(255, 112, 184, 0.04)",
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F4C46B]/[0.06] sm:h-[380px] sm:w-[380px]" />
      </div>

      {/* Subtle corner editorial registration hairlines (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-8 hidden items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.26em] text-white/35 md:flex"
      >
        <span className="flex items-center gap-2.5">
          <span className="inline-block h-px w-6 bg-[#F4C46B]/50" />
          <span>Portfolio · Vol. 01</span>
        </span>
        <span className="flex items-center gap-2.5">
          <span>13.08° N · 80.27° E</span>
          <span className="inline-block h-px w-6 bg-[#C4B5FD]/50" />
        </span>
      </div>

      {/* Side hairline frame accents (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-8 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex"
      >
        <span className="h-14 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        <span
          className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/30"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          Full-Stack · AI · 3D
        </span>
        <span className="h-14 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex"
      >
        <span className="h-14 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        <span
          className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/30"
          style={{ writingMode: "vertical-rl" }}
        >
          Edition · 2026
        </span>
        <span className="h-14 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
      </div>

      {/* Floating glass portfolio navigation dock */}
      <div className="absolute inset-x-0 top-5 z-30 flex justify-center px-4 sm:top-6">
        <motion.nav
          aria-label="Exhibition quick navigation"
          initial={reducedMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2 py-1.5 shadow-[0_14px_44px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl sm:gap-1.5 sm:px-2.5"
        >
          <span className="px-2.5 font-serif text-sm font-semibold italic tracking-wide text-[#F4C46B]">
            MP.
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
          {DOCK_ITEMS.map(({ key, label, href }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleDockClick(key, href)}
                className={`relative rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] transition-colors sm:px-3.5 sm:text-[10px] ${
                  isActive ? "text-[#F3F0E9]" : "text-white/55 hover:text-white/90"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-full border border-[#F4C46B]/30 bg-white/[0.08]"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </motion.nav>
      </div>

      {/* Premium cinematic twilight sunset car backdrop matching gold -> rose -> lavender */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        <motion.img
          src="./sunset-car-bg.jpg"
          alt=""
          animate={reducedMotion ? undefined : { scale: [1.02, 1.07, 1.02] }}
          transition={
            reducedMotion
              ? undefined
              : { duration: 24, repeat: Infinity, ease: "easeInOut" }
          }
          className="h-full w-full object-cover object-[50%_58%] opacity-[0.58]"
          style={{
            filter: "brightness(0.84) contrast(1.12) saturate(0.96)",
          }}
        />
        {/* Soft editorial twilight scrim for crisp contrast on name & buttons */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(14,7,21,0.52) 0%, rgba(14,7,21,0.16) 40%, rgba(10,6,14,0.44) 72%, rgba(8,9,11,0.92) 100%)",
          }}
        />
        {/* Subtle radial focus cushion behind the subtitle & CTA row */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 24% at 50% 78%, rgba(8,6,12,0.52) 0%, transparent 72%)",
          }}
        />
      </div>

      {/* GPU Three.js particle text */}
      <ParticleNameCanvas reducedMotion={reducedMotion} />

      {/* Atmospheric edge vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 84% 76% at 50% 48%, transparent 40%, rgba(6,3,9,0.72) 100%)",
        }}
      />

      {/* Bottom-anchored editorial lockup (never overlaps PRABU on any viewport height) */}
      <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-end px-6 pb-[88px] text-center sm:pb-[98px]">
        <h1 className="sr-only">S S MANIKANDA PRABU</h1>

        {/* Refined editorial italic subtitle */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.44, ease: "easeOut" }}
          className="mt-4 max-w-[560px] text-[15.5px] italic leading-relaxed text-white/80 sm:mt-5 sm:text-[18.5px]"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            textShadow: "0 2px 24px rgba(0,0,0,0.55)",
          }}
        >
          Crafting full-stack systems, applied AI, and interactive 3D digital
          experiences with precision.
        </motion.p>

        {/* Dual action row: primary luminous CTA + subtle resume link */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.56, ease: "easeOut" }}
          className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3.5 sm:mt-7"
        >
          <motion.a
            href="#hero"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[#F4C46B]/45 bg-gradient-to-r from-[#F4C46B]/18 via-[#FF70B8]/12 to-[#C4B5FD]/16 px-7 py-3 font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#F3F0E9] shadow-[0_10px_36px_rgba(0,0,0,0.45),0_0_28px_rgba(244,196,107,0.12)] backdrop-blur-md transition-colors hover:border-[#F4C46B]/80"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative z-10">Enter Portfolio</span>
            <span
              aria-hidden="true"
              className="relative z-10 text-[13px] text-[#F4C46B] transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </motion.a>

          <motion.a
            href="./S_S_Manikanda_Prabu_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
          >
            <span>Resume</span>
            <span aria-hidden="true" className="text-[#C4B5FD]">
              ↗
            </span>
          </motion.a>
        </motion.div>

        {/* Subtle interactive discovery hint */}
        <motion.span
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.85 }}
          className="mt-5 hidden font-mono text-[9px] uppercase tracking-[0.28em] text-white/30 sm:inline-block"
        >
          Move cursor across name to swirl particles
        </motion.span>
      </div>

      {/* Seamless bottom melt into HeroSection #08090B */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "140px",
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, rgba(8,9,11,0) 0%, rgba(8,9,11,0.72) 55%, #08090B 100%)",
          zIndex: 6,
        }}
      />

      {/* Bottom footer bar */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.78, ease: "easeOut" }}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px 22px",
        }}
        className="sm:!px-[36px]"
      >
        {/* Left: Verified social links */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex text-white/70 transition-colors hover:text-[#F4C46B]"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.1.68-.22.68-.49 0-.24-.01-.89-.01-1.74-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0112 6.84c.85 0 1.7.12 2.5.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.26 10.26 0 0022 12.26C22 6.58 17.52 2 12 2z" />
              </svg>
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex text-white/70 transition-colors hover:text-[#F4C46B]"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4.5 9H7v11H4.5zM5.75 4a1.6 1.6 0 100 3.2 1.6 1.6 0 000-3.2zM9.5 9H12v1.6c.4-.8 1.6-1.7 3.2-1.7 2.6 0 3.3 1.6 3.3 4.2V20H16v-4.9c0-1.3-.5-2.1-1.6-2.1S12.5 13.8 12.5 15V20H9.5z" />
              </svg>
            </a>
          </div>
          <a href="#about" style={footerLabel} className="hidden sm:inline hover:text-white">
            SRM IST · CSE · 2028
          </a>
        </div>

        {/* Center: animated scroll cue */}
        <a
          href="#hero"
          className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2.5 transition-opacity hover:opacity-100"
          style={footerLabel}
        >
          <span className="h-4 w-px overflow-hidden bg-white/15">
            <motion.span
              animate={reducedMotion ? undefined : { y: ["-100%", "100%"] }}
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
              }
              className="block h-full w-full bg-[#F4C46B]"
            />
          </span>
          <span className="text-white/90">Scroll</span>
          <span className="hidden sm:inline">To Explore</span>
        </a>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <a href="#work" style={footerLabel} className="hidden sm:inline hover:text-white">
            Selected Work
          </a>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            style={{ opacity: 0.7 }}
          >
            <path
              d="M5 15V9M10 19V5M15 16V8M20 13v-2"
              stroke="#F4C46B"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </motion.div>
    </section>
  );
}
