import { useEffect, useState } from "react";
import { PROFILE } from "./data/profile";
import { PaperBurnReveal } from "./components/ui/PaperBurnReveal";
import { FlashlightOverlay } from "./components/ui/FlashlightOverlay";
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
  const [lowPower, setLowPower] = useState(false);
  const [flashlight, setFlashlight] = useState(false);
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
      <FlashlightOverlay
        active={flashlight}
        onClose={() => setFlashlight(false)}
      />
      <Navbar
        lowPower={lowPower}
        onToggleLowPower={() => setLowPower((v) => !v)}
        flashlight={flashlight}
        onToggleFlashlight={() => setFlashlight((v) => !v)}
      />

      <main>
        <FrontLoadHero reducedMotion={reducedMotion} />
        <HeroSection
          lowPower={lowPower}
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

      <footer className="border-t border-white/12 bg-[#050608] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 font-mono text-[11px] tracking-[0.2em] text-[#92949A] sm:flex-row lg:px-12">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}
          </p>
          <p className="text-[#C6A46A]">{PROFILE.positioning.toUpperCase()}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
