import { motion } from "framer-motion";
import type { FlagshipProject } from "../../data/profile";

const PROJECT_IMAGES: Record<FlagshipProject["visualTheme"], string> = {
  mavora: "./projects/mavora.png",
  synapse: "./projects/synapse.jpg",
  ecotwin: "./projects/ecotwin.jpg",
  srm: "./projects/srm-note-finder.png",
};

export function ProjectVisual({
  theme,
  title,
  index,
}: {
  theme: FlagshipProject["visualTheme"];
  title: string;
  index: string;
}) {
  const src = PROJECT_IMAGES[theme];

  return (
    <div className="group relative aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#0B0C0F]">
      <motion.img
        src={src}
        alt={`${title} interface preview`}
        loading="lazy"
        decoding="async"
        whileHover={{ scale: 1.03 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full object-cover object-top"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090B]/70 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-50"
      />

      <div className="pointer-events-none absolute bottom-5 left-6 z-10 font-mono text-[10px] tracking-[0.28em] text-[#F3F0E9]/85">
        {index} — {title}
      </div>
    </div>
  );
}
