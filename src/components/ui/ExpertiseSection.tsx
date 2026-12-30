import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EXPERTISE_DOMAINS } from "../../data/profile";
import { ConstellationCanvas } from "./ConstellationCanvas";

export function ExpertiseSection({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(EXPERTISE_DOMAINS[0].id);
  const activeDomain =
    EXPERTISE_DOMAINS.find((d) => d.id === activeId) ?? EXPERTISE_DOMAINS[0];

  return (
    <section
      id="expertise"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-white/10 bg-[#08090B] py-32 sm:py-40"
    >
      <ConstellationCanvas
        reducedMotion={reducedMotion}
        sectionRef={sectionRef}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <span className="font-mono text-[11px] tracking-[0.28em] text-[#C6A46A]">
              04 / EXPERTISE
            </span>

            <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,4.5rem)] font-normal leading-[0.96] tracking-[-0.02em] text-[#F3F0E9]">
              Technical{" "}
              <span className="italic text-[#C6A46A]">Ecosystem.</span>
            </h2>

            <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
              {EXPERTISE_DOMAINS.map((domain) => {
                const isActive = domain.id === activeDomain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => setActiveId(domain.id)}
                    onMouseEnter={() => setActiveId(domain.id)}
                    className={`group flex w-full items-center justify-between py-5 text-left transition-colors duration-300 ${
                      isActive
                        ? "text-[#F3F0E9]"
                        : "text-[#92949A] hover:text-[#F3F0E9]"
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className={`font-mono text-[11px] tracking-[0.22em] ${
                          isActive ? "text-[#C6A46A]" : "text-[#92949A]/50"
                        }`}
                      >
                        {domain.index}
                      </span>
                      <span className="font-serif text-2xl sm:text-3xl">
                        {domain.label}
                      </span>
                    </div>
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                        isActive ? "bg-[#C6A46A]" : "bg-white/15"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDomain.id}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-serif text-2xl italic leading-relaxed text-[#F3F0E9]/85 sm:text-3xl">
                  {activeDomain.statement}
                </p>

                <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
                  {activeDomain.technologies.map((tech, idx) => (
                    <div
                      key={tech.name}
                      className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                    >
                      <span className="font-mono text-[11px] tracking-[0.22em] text-[#C6A46A] sm:col-span-2">
                        0{idx + 1}
                      </span>
                      <span className="font-serif text-2xl text-[#F3F0E9] sm:col-span-4">
                        {tech.name}
                      </span>
                      <span className="text-sm font-light text-[#92949A] sm:col-span-6">
                        {tech.role}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
