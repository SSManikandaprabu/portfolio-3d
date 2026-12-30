import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Github, X } from "lucide-react";
import { FLAGSHIP_PROJECTS, type FlagshipProject } from "../../data/profile";
import { ProjectVisual } from "./ProjectVisual";
import { FlashlightOverlay } from "./FlashlightOverlay";
import { GoldLeavesCanvas } from "./GoldLeavesCanvas";

function FlagshipProjectCard({
  project,
  reversed,
  reducedMotion,
  onOpenCaseStudy,
}: {
  project: FlagshipProject;
  reversed: boolean;
  reducedMotion: boolean;
  onOpenCaseStudy: (project: FlagshipProject) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const visualY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  return (
    <article
      ref={cardRef}
      className="border-t border-white/10 py-20 sm:py-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <motion.div
          style={reducedMotion ? undefined : { y: visualY }}
          className={`lg:col-span-7 ${reversed ? "lg:order-2" : "lg:order-1"}`}
        >
          <ProjectVisual
            theme={project.visualTheme}
            title={project.title}
            index={project.index}
          />
        </motion.div>

        <motion.div
          className={`lg:col-span-5 ${reversed ? "lg:order-1" : "lg:order-2"}`}
        >
          <div className="flex items-start justify-between gap-4 font-mono text-[10px] tracking-[0.24em] text-[#92949A] sm:items-center sm:tracking-[0.28em]">
            <span className="text-[#C6A46A]">{project.subtitle.toUpperCase()}</span>
            <span className="shrink-0 whitespace-nowrap">{project.year}</span>
          </div>

          <h3 className="mt-5 font-serif text-5xl font-normal tracking-[-0.02em] text-[#F3F0E9] sm:text-6xl">
            {project.title}
          </h3>

          <p className="mt-6 text-base font-light leading-relaxed text-[#92949A]">
            {project.description}
          </p>

          <p className="mt-7 font-mono text-[11px] leading-relaxed tracking-[0.12em] text-[#F3F0E9]/65">
            {project.stack.join("  ·  ")}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-8 border-t border-white/10 pt-7">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link font-mono text-[11px] tracking-[0.22em] text-[#C6A46A] transition-colors hover:text-[#F3F0E9]"
              >
                <span>VIEW PROJECT</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onOpenCaseStudy(project)}
              className="editorial-link font-mono text-[11px] tracking-[0.22em] text-[#F3F0E9] transition-colors hover:text-[#C6A46A]"
            >
              <span>CASE STUDY</span>
            </button>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.2em] text-[#92949A] transition-colors hover:text-[#F3F0E9]"
                aria-label={`${project.title} source code on GitHub`}
              >
                <Github className="h-3.5 w-3.5" />
                <span>GITHUB</span>
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </article>
  );
}

export function ProjectsSection({
  reducedMotion,
  externalProjectId,
  onClearExternalProject,
}: {
  reducedMotion: boolean;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
}) {
  const [activeCaseStudy, setActiveCaseStudy] =
    useState<FlagshipProject | null>(null);
  const [flashlight, setFlashlight] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Auto-turn off Flashlight mode when leaving Selected Work
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !flashlight) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) setFlashlight(false);
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [flashlight]);

  useEffect(() => {
    if (!externalProjectId) return;
    const found = FLAGSHIP_PROJECTS.find((p) => p.id === externalProjectId);
    if (found) {
      setActiveCaseStudy(found);
      onClearExternalProject?.();
    }
  }, [externalProjectId, onClearExternalProject]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCaseStudy(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative border-t border-white/10 bg-[#08090B] py-32 sm:py-40"
    >
      <GoldLeavesCanvas
        reducedMotion={reducedMotion}
        sectionRef={sectionRef}
      />
      <FlashlightOverlay
        active={flashlight}
        onClose={() => setFlashlight(false)}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12">
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[11px] tracking-[0.28em] text-[#C6A46A]">
              03 / SELECTED WORK
            </span>
            <h2 className="mt-5 font-serif text-[clamp(2.8rem,5.5vw,4.8rem)] font-normal leading-[0.96] tracking-[-0.02em] text-[#F3F0E9]">
              Selected{" "}
              <span className="italic text-[#C6A46A]">Works.</span>
            </h2>
          </div>
          <div className="flex max-w-sm flex-col items-start gap-4 md:items-end md:text-right">
            <p className="text-sm font-light leading-relaxed text-[#92949A]">
              Four production systems across campus-scale infrastructure,
              real-time healthcare, client-side WebAssembly, and 3D commerce.
            </p>
            <button
              type="button"
              onClick={() => setFlashlight((v) => !v)}
              aria-pressed={flashlight}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em] transition-colors ${
                flashlight
                  ? "border-[#C6A46A] text-[#C6A46A]"
                  : "border-white/15 text-[#92949A] hover:border-[#C6A46A]/60 hover:text-[#F3F0E9]"
              }`}
              title="Explore Selected Work in Flashlight mode (Esc to turn off)"
            >
              {flashlight ? "FLASHLIGHT: ON" : "FLASHLIGHT: OFF"}
            </button>
          </div>
        </div>

        <div>
          {FLAGSHIP_PROJECTS.map((project, idx) => (
            <FlagshipProjectCard
              key={project.id}
              project={project}
              reversed={idx % 2 === 1}
              reducedMotion={reducedMotion}
              onOpenCaseStudy={setActiveCaseStudy}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeCaseStudy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#08090B]/90 p-4 backdrop-blur-md sm:p-6"
            onClick={() => setActiveCaseStudy(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-white/12 bg-[#111216] p-8 sm:p-12"
            >
              <button
                type="button"
                onClick={() => setActiveCaseStudy(null)}
                className="absolute right-6 top-6 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-[#92949A] transition-colors hover:border-[#C6A46A] hover:text-[#F3F0E9]"
                aria-label="Close case study"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[10px] tracking-[0.28em] text-[#C6A46A]">
                CASE STUDY · {activeCaseStudy.index}
              </p>
              <h3
                id="case-study-title"
                className="mt-3 font-serif text-4xl font-normal text-[#F3F0E9] sm:text-5xl"
              >
                {activeCaseStudy.title}
              </h3>
              <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-[#92949A]">
                {activeCaseStudy.role.toUpperCase()} · {activeCaseStudy.year}
              </p>

              <div className="mt-8 space-y-6 border-t border-white/10 pt-7">
                <div>
                  <h4 className="font-mono text-[10px] tracking-[0.24em] text-[#C6A46A]">
                    OVERVIEW
                  </h4>
                  <p className="mt-2 text-base font-light leading-relaxed text-[#F3F0E9]/90">
                    {activeCaseStudy.caseStudy.overview}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] tracking-[0.24em] text-[#C6A46A]">
                    ARCHITECTURAL DECISIONS
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {activeCaseStudy.caseStudy.architecture.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm font-light leading-relaxed text-[#92949A]"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C6A46A]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] tracking-[0.24em] text-[#C6A46A]">
                    ENGINEERING FOCUS
                  </h4>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#92949A]">
                    {activeCaseStudy.caseStudy.engineeringFocus}
                  </p>
                </div>

                <p className="pt-2 font-mono text-[11px] tracking-[0.14em] text-[#F3F0E9]/70">
                  {activeCaseStudy.stack.join("  ·  ")}
                </p>
              </div>

              {(activeCaseStudy.liveUrl || activeCaseStudy.githubUrl) && (
                <div className="mt-8 flex flex-wrap gap-6 border-t border-white/10 pt-6">
                  {activeCaseStudy.liveUrl && (
                    <a
                      href={activeCaseStudy.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link font-mono text-[11px] tracking-[0.22em] text-[#C6A46A] hover:text-[#F3F0E9]"
                    >
                      <span>OPEN LIVE DEPLOYMENT</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {activeCaseStudy.githubUrl && (
                    <a
                      href={activeCaseStudy.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link font-mono text-[11px] tracking-[0.22em] text-[#F3F0E9] hover:text-[#C6A46A]"
                    >
                      <span>GITHUB REPOSITORY</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
