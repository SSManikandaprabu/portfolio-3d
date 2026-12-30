import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (reducedMotion || !visible || fading) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    // Snap immediately to top so the burn always reveals the particle hero
    window.scrollTo({ top: 0, behavior: "auto" });

    // Lock scroll cleanly while the lightweight (0.51MB, ~4s) burn runs
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const blockScroll = (e: Event) => {
      e.preventDefault();
    };
    const blockKeys = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === " " ||
        e.key === "Home" ||
        e.key === "End"
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", blockKeys, { passive: false });

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      video.playbackRate = 2.0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setVisible(false);
        });
      }
    }

    // Guaranteed unlock safety timer
    const safety = window.setTimeout(() => {
      setFading(true);
      window.setTimeout(() => setVisible(false), 260);
    }, 4400);

    return () => {
      window.clearTimeout(safety);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockKeys);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [reducedMotion, visible, fading]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    window.setTimeout(() => setVisible(false), 260);
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] overflow-hidden transition-opacity duration-300 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        src="./burning-paper-reveal.webm"
        muted
        playsInline
        preload="auto"
        onEnded={dismiss}
        onError={() => setVisible(false)}
        className="h-full w-full object-cover"
      />

      <button
        type="button"
        onClick={dismiss}
        className="pointer-events-auto fixed right-6 top-6 z-[121] rounded-full border border-[#1A1612]/25 bg-[#08090B]/75 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3F0E9] backdrop-blur-md transition hover:border-[#C6A46A] hover:text-[#C6A46A]"
      >
        Skip
      </button>
    </div>
  );
}
