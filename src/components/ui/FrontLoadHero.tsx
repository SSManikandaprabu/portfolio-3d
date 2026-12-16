import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { PROFILE } from "../../data/profile";

const footerLabel: CSSProperties = {
  fontSize: "10.5px",
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: "rgba(255,255,255,0.6)",
  fontFamily: "'Inter', sans-serif",
  textDecoration: "none",
};

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M11.3 4.6 L4.7 10.1 c-.44.37-.7.92-.7 1.5 V19 a1.6 1.6 0 001.6 1.6 H9 v-4.4 a3 3 0 016 0 V20.6 h3.4 A1.6 1.6 0 0020 19 v-7.4 c0-.58-.26-1.13-.7-1.5 L12.7 4.6 a1.1 1.1 0 00-1.4 0 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function WorkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 12.2 L11 14.7 L15.6 9.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExpertiseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect
        x="4"
        y="5.5"
        width="16"
        height="15"
        rx="2.6"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M4 9.6 H20" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 3.6 V6.4 M15.5 3.6 V6.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <g fill="currentColor">
        <circle cx="8.4" cy="13" r="0.9" />
        <circle cx="12" cy="13" r="0.9" />
        <circle cx="15.6" cy="13" r="0.9" />
        <circle cx="8.4" cy="16.6" r="0.9" />
        <circle cx="12" cy="16.6" r="0.9" />
        <circle cx="15.6" cy="16.6" r="0.9" />
      </g>
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="13" r="7.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="11" cy="13" r="3.3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M11 13 L19 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M15.5 5 H19 V8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DOCK_ITEMS = [
  { key: "home", label: "Home", href: "#front", Icon: HomeIcon },
  { key: "work", label: "Selected Work", href: "#work", Icon: WorkIcon },
  {
    key: "expertise",
    label: "Expertise",
    href: "#expertise",
    Icon: ExpertiseIcon,
  },
  { key: "contact", label: "Contact", href: "#contact", Icon: ContactIcon },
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
        overflow: "hidden",
        backgroundColor: "#000",
      }}
    >
      {/* Floating glass icon dock */}
      <div
        style={{
          position: "absolute",
          top: "26px",
          left: 0,
          right: 0,
          zIndex: 30,
          display: "flex",
          justifyContent: "center",
          padding: "0 20px",
        }}
      >
        <motion.nav
          aria-label="Exhibition quick navigation"
          initial={reducedMotion ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 10px",
            borderRadius: "999px",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.14)",
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            boxShadow:
              "0 12px 44px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.16)",
          }}
        >
          {DOCK_ITEMS.map(({ key, label, href, Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleDockClick(key, href)}
                aria-label={label}
                title={label}
                style={{
                  position: "relative",
                  width: "58px",
                  height: "30px",
                  borderRadius: "999px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isActive ? "#fff" : "rgba(255,255,255,0.62)",
                  transition: "color 0.2s ease",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="dock-active"
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "999px",
                      background: "rgba(0,0,0,0.34)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
                    }}
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1, display: "flex" }}>
                  <Icon />
                </span>
              </button>
            );
          })}
        </motion.nav>
      </div>

      {/* Full-bleed background video */}
      <video
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
        src="./hero.mp4"
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
      />

      {/* Atmospheric overlays */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.20)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.26) 0%, transparent 22%, transparent 60%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.15) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-14%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "1000px",
          height: "720px",
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(14,116,144,0.06) 0%, transparent 68%)",
          pointerEvents: "none",
        }}
      />

      {/* Centered portfolio exhibition lockup */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 24px",
        }}
      >
        {/* Brand lockup */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            marginBottom: "26px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2 L20 9 L12 22 L4 9 Z"
                stroke="#fff"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M4 9 H20 M12 2 V22 M8 9 L12 22 L16 9"
                stroke="#fff"
                strokeWidth="0.7"
                opacity="0.55"
              />
            </svg>
            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                color: "#fff",
                fontFamily: "'Inter', sans-serif",
                paddingLeft: "0.28em",
              }}
            >
              Manikanda Prabu
            </span>
          </div>
          <span
            style={{
              fontSize: "10px",
              fontWeight: 500,
              letterSpacing: "0.34em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.65)",
              fontFamily: "'Inter', sans-serif",
              paddingLeft: "0.34em",
            }}
          >
            Presents
          </span>
        </motion.div>

        {/* Two-line Playfair Display serif headline */}
        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.24, ease: "easeOut" }}
          style={{
            margin: 0,
            fontFamily: "'Playfair Display', Georgia, serif",
            textTransform: "uppercase",
            color: "#fff",
            textShadow: "0 2px 40px rgba(0,0,0,0.4)",
          }}
        >
          <span
            style={{
              display: "block",
              fontWeight: 400,
              fontSize: "clamp(3.3rem, 8.6vw, 6.4rem)",
              lineHeight: 1,
              letterSpacing: "0.02em",
            }}
          >
            Crafted
          </span>
          <span
            style={{
              display: "block",
              fontWeight: 700,
              fontSize: "clamp(3rem, 8.2vw, 6.2rem)",
              lineHeight: 0.98,
              letterSpacing: "0.01em",
            }}
          >
            In Code
          </span>
        </motion.h1>

        {/* Italic subtitle */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.42, ease: "easeOut" }}
          style={{
            margin: "24px 0 0",
            maxWidth: "520px",
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: "18px",
            lineHeight: 1.5,
            color: "rgba(255,255,255,0.85)",
            textShadow: "0 1px 20px rgba(0,0,0,0.45)",
          }}
        >
          A journey through full-stack architecture, applied AI, and interactive
          3D digital experiences.
        </motion.p>

        {/* True-ellipse oval CTA */}
        <motion.a
          href="#hero"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.58, ease: "easeOut" }}
          whileHover={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          whileTap={{ scale: 0.97 }}
          style={{
            marginTop: "38px",
            padding: "20px 58px",
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.6)",
            color: "#fff",
            textDecoration: "none",
            fontSize: "12px",
            fontWeight: 500,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontFamily: "'Inter', sans-serif",
            backgroundColor: "rgba(255,255,255,0)",
          }}
        >
          Enter Portfolio
        </motion.a>
      </div>

      {/* Bottom footer bar */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px 26px",
        }}
        className="sm:!px-[40px]"
      >
        {/* Left: Verified social links */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              style={{ color: "rgba(255,255,255,0.75)", display: "flex" }}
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
              style={{ color: "rgba(255,255,255,0.75)", display: "flex" }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4.5 9H7v11H4.5zM5.75 4a1.6 1.6 0 100 3.2 1.6 1.6 0 000-3.2zM9.5 9H12v1.6c.4-.8 1.6-1.7 3.2-1.7 2.6 0 3.3 1.6 3.3 4.2V20H16v-4.9c0-1.3-.5-2.1-1.6-2.1S12.5 13.8 12.5 15V20H9.5z" />
              </svg>
            </a>
          </div>
          <a href="#about" style={footerLabel} className="hidden sm:inline">
            SRM IST · CSE
          </a>
        </div>

        {/* Center */}
        <a
          href="#hero"
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            ...footerLabel,
            display: "flex",
            gap: "5px",
          }}
        >
          <span style={{ color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>
            Scroll
          </span>
          <span>To Navigate</span>
        </a>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <a href="#work" style={footerLabel} className="hidden sm:inline">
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
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </motion.div>
    </section>
  );
}
