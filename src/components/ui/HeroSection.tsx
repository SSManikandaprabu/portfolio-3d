import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { PROFILE } from "../../data/profile";
import { SpiderCabinetStage } from "./SpiderCabinetStage";

const HEADLINE_LINES = ["ENGINEERING", "THE DIGITAL", "EXPERIENCE."];

export function HeroSection({
  reducedMotion,
  onSelectProject,
}: {
  lowPower: boolean;
  reducedMotion: boolean;
  onSelectProject?: (projectId: string) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const mediaOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#08090B] pt-24 pb-16"
    >
      {/* Photorealistic dew-kissed orb-weaver web blended seamlessly onto #08090B */}
      <img
        src="./sprites/spider-web.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover opacity-50"
        style={{ mixBlendMode: "screen" }}
      />

      {/* Seamless top edge fade melting from FrontLoadHero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-[#08090B] to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 72% 45%, rgba(198, 164, 106, 0.11) 0%, rgba(17, 18, 22, 0.4) 38%, rgba(8, 9, 11, 0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-10 lg:px-12">
        <motion.div
          style={reducedMotion ? undefined : { y: textY }}
          className="lg:col-span-6"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 flex items-center gap-4"
          >
            <span className="h-px w-10 bg-[#C6A46A]" />
            <span className="font-mono text-[11px] tracking-[0.28em] text-[#C6A46A]">
              01 / PORTFOLIO EDITION
            </span>
          </motion.div>

          <h1 className="font-serif text-[clamp(2.65rem,5.2vw,5.1rem)] font-medium leading-[0.94] tracking-[-0.02em] text-[#F3F0E9]">
            {HEADLINE_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className={`block ${
                    i === 1 ? "italic font-normal text-[#C6A46A]" : ""
                  }`}
                  initial={reducedMotion ? false : { y: "105%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.12 + i * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-xl text-base font-light leading-relaxed text-[#92949A] sm:text-lg"
          >
            {PROFILE.heroSubtitle}
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 flex flex-col gap-8 border-t border-white/12 pt-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="font-mono text-xs tracking-[0.24em] text-[#F3F0E9]">
                {PROFILE.name}
              </p>
              <p className="mt-1.5 font-mono text-[11px] tracking-[0.2em] text-[#92949A]">
                {PROFILE.role}
              </p>
            </div>

            <a
              href="#work"
              className="editorial-link font-mono text-[11px] tracking-[0.24em] text-[#C6A46A] transition-colors duration-300 hover:text-[#F3F0E9]"
            >
              <span>VIEW SELECTED WORK</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
          </motion.div>
        </motion.div>

        {/* Right: Interactive Curiosity-Cabinet Stage */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { y: mediaY, opacity: mediaOpacity }
          }
          className="relative flex h-[420px] w-full items-center justify-center sm:h-[490px] lg:col-span-6 lg:h-[560px]"
        >
          <SpiderCabinetStage
            reducedMotion={reducedMotion}
            onSelectProject={onSelectProject}
            stageRef={sectionRef}
          />
        </motion.div>
      </div>

      <motion.a
        href="#about"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        aria-label="Scroll to About section"
      >
        <span className="font-mono text-[10px] tracking-[0.28em] text-[#92949A]">
          SCROLL
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          {!reducedMotion && (
            <motion.span
              className="absolute left-0 top-0 h-4 w-full bg-[#C6A46A]"
              animate={{ y: ["-100%", "260%"] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}
        </span>
      </motion.a>
    </section>
  );
}
