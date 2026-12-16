import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TIMELINE_ENTRIES } from "../../data/profile";

export function JourneySection({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.8", "end 0.85"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="journey"
      className="relative border-t border-white/12 bg-gradient-to-b from-[#111216] via-[#0B0C0F] to-[#08090B] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[11px] tracking-[0.26em] text-[#C6A46A]">
                  05 / JOURNEY
                </span>
                <span className="h-px flex-1 bg-white/12" />
              </div>

              <h2 className="mt-7 font-serif text-[clamp(2.5rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.02em] text-[#F3F0E9]">
                EXPERIENCE{" "}
                <span className="italic font-normal text-[#C6A46A]">
                  &amp; MILESTONES.
                </span>
              </h2>

              <p className="mt-5 text-sm font-light leading-relaxed text-[#92949A]">
                Verified academic foundation, engineering internships,
                certifications, and national recognitions.
              </p>
            </div>
          </div>

          <div ref={timelineRef} className="relative pl-8 sm:pl-12 lg:col-span-8">
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-2.5 top-2 w-px bg-white/12 sm:left-4"
            />

            <motion.div
              aria-hidden="true"
              style={
                reducedMotion
                  ? { scaleY: 1 }
                  : { scaleY: lineScaleY, transformOrigin: "top" }
              }
              className="absolute bottom-0 left-2.5 top-2 w-px bg-[#C6A46A] sm:left-4"
            />

            <div className="space-y-12">
              {TIMELINE_ENTRIES.map((entry, idx) => (
                <motion.article
                  key={entry.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.65,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative border-b border-white/12 pb-10 last:border-b-0 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border border-[#C6A46A] bg-[#08090B] sm:-left-[37px]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#C6A46A]" />
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.22em] text-[#C6A46A]">
                      {entry.period.toUpperCase()}
                    </span>
                    <span className="border border-white/12 bg-[#111216] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-[#92949A]">
                      {entry.kind.toUpperCase()}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-medium text-[#F3F0E9] sm:text-3xl">
                    {entry.title}
                  </h3>

                  <p className="mt-1 font-mono text-xs tracking-[0.14em] text-[#F3F0E9]/75">
                    {entry.organization}
                    {entry.location ? ` · ${entry.location}` : ""}
                  </p>

                  <p className="mt-3 text-sm font-light leading-relaxed text-[#92949A]">
                    {entry.summary}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
