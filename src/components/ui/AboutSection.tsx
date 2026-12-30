import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { PROFILE } from "../../data/profile";
import { JellyfishSmokeCanvas } from "./JellyfishSmokeCanvas";

export function AboutSection({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-white/10 bg-[#08090B] py-32 sm:py-40"
    >
      <JellyfishSmokeCanvas
        reducedMotion={reducedMotion}
        sectionRef={sectionRef}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <span className="font-mono text-[11px] tracking-[0.28em] text-[#C6A46A]">
              02 / ABOUT
            </span>

            <h2 className="mt-6 font-serif text-[clamp(2.9rem,5.6vw,5rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#F3F0E9]">
              <span className="block overflow-hidden">
                <span className="block">BEYOND</span>
              </span>
              <span className="block overflow-hidden">
                <span className="block italic text-[#C6A46A]">THE CODE.</span>
              </span>
            </h2>

            <motion.div
              style={reducedMotion ? undefined : { y: parallaxY }}
              className="mt-12 border-l border-[#C6A46A]/45 pl-6"
            >
              <p className="font-serif text-xl italic leading-relaxed text-[#F3F0E9]/85 sm:text-2xl">
                “Software should feel inevitable—architecturally sound beneath
                the surface, and unmistakably human on the screen.”
              </p>
              <p className="mt-5 font-mono text-[10px] tracking-[0.24em] text-[#92949A]">
                {PROFILE.education.institution.toUpperCase()} · CGPA{" "}
                {PROFILE.education.cgpa}
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xl font-light leading-relaxed text-[#F3F0E9]/90 sm:text-2xl">
              I am a Computer Science and Engineering undergraduate at SRM
              Institute of Science and Technology and a developer passionate
              about building high-quality digital products.
            </p>

            <p className="mt-6 text-base font-light leading-relaxed text-[#92949A]">
              From privacy-first browser runtimes and blockchain credential
              registries to luxury 3D commerce and applied machine learning, I
              approach every product as an end-to-end architectural discipline.
            </p>

            <div className="mt-16 divide-y divide-white/10 border-y border-white/10">
              {PROFILE.aboutPillars.map((pillar) => (
                <div
                  key={pillar.index}
                  className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono text-[11px] tracking-[0.24em] text-[#C6A46A] sm:col-span-2">
                    {pillar.index}
                  </span>
                  <h3 className="font-serif text-2xl font-normal text-[#F3F0E9] sm:col-span-4">
                    {pillar.title}
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[#92949A] sm:col-span-6">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
