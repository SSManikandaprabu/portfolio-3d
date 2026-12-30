import { useEffect, useState } from "react";
import { PROFILE } from "./data/profile";
import { PaperBurnReveal } from "./components/ui/PaperBurnReveal";
import { Navbar } from "./components/ui/Navbar";
import { FrontLoadHero } from "./components/ui/FrontLoadHero";
import { HeroSection } from "./components/ui/HeroSection";
import { AboutSection } from "./components/ui/AboutSection";
import { ProjectsSection } from "./components/ui/ProjectsSection";
import { ExpertiseSection } from "./components/ui/ExpertiseSection";
import { JourneySection } from "./components/ui/JourneySection";
import { ContactSection } from "./components/ui/ContactSection";

export function App() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleSelectHeroProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    document.querySelector("#work")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mqMotion.matches);

    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mqMotion.addEventListener("change", onMotionChange);
    return () => mqMotion.removeEventListener("change", onMotionChange);
  }, []);

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F3F0E9]">
      <PaperBurnReveal reducedMotion={reducedMotion} />
      <Navbar />

      <main>
        <FrontLoadHero reducedMotion={reducedMotion} />
        <HeroSection
          lowPower={false}
          reducedMotion={reducedMotion}
          onSelectProject={handleSelectHeroProject}
        />
        <AboutSection reducedMotion={reducedMotion} />
        <ProjectsSection
          reducedMotion={reducedMotion}
          externalProjectId={selectedProjectId}
          onClearExternalProject={() => setSelectedProjectId(null)}
        />
        <ExpertiseSection reducedMotion={reducedMotion} />
        <JourneySection reducedMotion={reducedMotion} />
        <ContactSection reducedMotion={reducedMotion} />
      </main>

      <footer className="relative overflow-hidden border-t border-white/12 bg-[#050608] pt-8">
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 pb-4 font-mono text-[11px] tracking-[0.2em] text-[#92949A] sm:flex-row lg:px-12">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}
          </p>
          <p className="text-[#C6A46A]">{PROFILE.positioning.toUpperCase()}</p>
        </div>

        {/* Running horse silhouette blended seamlessly into dark footer */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto -mt-2 h-44 w-full overflow-hidden sm:h-56 md:h-64"
        >
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260928_144832_2b6b23aa-4416-4fcb-9df4-132349c59edc.mp4"
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            className="h-full w-full object-cover object-[50%_40%] opacity-85"
            style={{
              filter: "invert(1) sepia(0.22) brightness(0.95) contrast(1.18)",
              mixBlendMode: "screen",
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#050608] to-transparent" />
        </div>
      </footer>
    </div>
  );
}

export default App;
