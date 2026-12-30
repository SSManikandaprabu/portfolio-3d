import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = 1.45;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setVisible(false);
      });
    }

    // Hard safety fallback so the overlay can never stay stuck
    const safety = window.setTimeout(() => {
      setFading(true);
      window.setTimeout(() => setVisible(false), 380);
    }, 8500);

    return () => window.clearTimeout(safety);
  }, [reducedMotion]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    window.setTimeout(() => setVisible(false), 320);
  };

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] overflow-hidden transition-opacity duration-300 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-none"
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
        className="h-full w-full object-cover scale-[1.10]"
      />
      <button
        type="button"
        onClick={dismiss}
        className="pointer-events-auto fixed bottom-6 right-6 z-[121] rounded-full border border-[#F3F0E9]/25 bg-[#08090B]/70 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3F0E9] backdrop-blur-md transition hover:border-[#C6A46A] hover:text-[#C6A46A]"
      >
        Skip
      </button>
    </div>
  );
}
