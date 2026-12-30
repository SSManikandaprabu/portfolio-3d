import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Always guarantee normal scrolling is never trapped
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";

    if (reducedMotion || !visible || fading) {
      return;
    }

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

    // Hard safety fallback so the overlay clears smoothly within 4.5s
    const safety = window.setTimeout(() => {
      setFading(true);
      window.setTimeout(() => setVisible(false), 260);
    }, 4500);

    return () => {
      window.clearTimeout(safety);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [reducedMotion, visible, fading]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    window.scrollTo({ top: 0, behavior: "auto" });
    window.setTimeout(() => setVisible(false), 300);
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
