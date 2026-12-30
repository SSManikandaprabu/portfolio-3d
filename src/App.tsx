import { useEffect, useState } from "react";
import { PaperBurnReveal } from "./components/ui/PaperBurnReveal";
import { Navbar } from "./components/ui/Navbar";
import { FrontLoadHero } from "./components/ui/FrontLoadHero";
import { HeroSection } from "./components/ui/HeroSection";
import { AboutSection } from "./components/ui/AboutSection";
import { ProjectsSection } from "./components/ui/ProjectsSection";
import { ExpertiseSection } from "./components/ui/ExpertiseSection";
import { JourneySection } from "./components/ui/JourneySection";
import { ContactSection } from "./components/ui/ContactSection";
import { HorseFooter } from "./components/ui/HorseFooter";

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
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }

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

      <HorseFooter reducedMotion={reducedMotion} />
    </div>
  );
}

export default App;
