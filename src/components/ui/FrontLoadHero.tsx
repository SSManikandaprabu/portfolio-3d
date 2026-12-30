import { type CSSProperties } from "react";
import { motion } from "framer-motion";
import { PROFILE } from "../../data/profile";
import { ParticleNameCanvas } from "./ParticleNameCanvas";

const footerLabel: CSSProperties = {
  fontSize: "10.5px",
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: "rgba(255,255,255,0.6)",
  fontFamily: "'Inter', sans-serif",
  textDecoration: "none",
};

export function FrontLoadHero({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  return (
    <section
      id="front"
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        overflow: "hidden",
        background:
          "radial-gradient(ellipse 75% 65% at 50% 48%, #1A0E24 0%, #0D0612 58%, #07030A 100%)",
      }}
    >
      {/* GPU Three.js particle text */}
      <ParticleNameCanvas reducedMotion={reducedMotion} />

      {/* Atmospheric vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 45%, rgba(7,3,10,0.65) 100%)",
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
        {/* Accessible hidden real H1 while particles render the visual name */}
        <h1 className="sr-only">S S MANIKANDA PRABU</h1>
        <div
          aria-hidden="true"
          style={{ height: "clamp(250px, 38vh, 350px)", width: "100%" }}
        />

        {/* Italic subtitle */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.42, ease: "easeOut" }}
          style={{
            margin: "28px 0 0",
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

        {/* Minimal borderless CTA */}
        <motion.a
          href="#hero"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.58, ease: "easeOut" }}
          whileHover={{ color: "#C6A46A", letterSpacing: "0.28em" }}
          whileTap={{ scale: 0.97 }}
          style={{
            marginTop: "38px",
            padding: "12px 24px",
            color: "#fff",
            textDecoration: "none",
            fontSize: "12px",
            fontWeight: 500,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontFamily: "'Inter', sans-serif",
            textShadow: "0 1px 18px rgba(0,0,0,0.45)",
          }}
        >
          Enter Portfolio
        </motion.a>
      </div>

      {/* Seamless bottom melt into HeroSection #08090B */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "150px",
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
