import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fading, setFading] = useState(false);
  const [textOpacity, setTextOpacity] = useState(1);
  const [textLift, setTextLift] = useState(0);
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

    // Lock page scroll while the burning paper intro is active
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Hard safety fallback so the overlay can never stay stuck
    const safety = window.setTimeout(() => {
      setFading(true);
      window.setTimeout(() => setVisible(false), 380);
    }, 8500);

    return () => {
      window.clearTimeout(safety);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reducedMotion]);

  // Also restore scroll immediately once dismissed/unmounted
  useEffect(() => {
    if (!visible) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    window.setTimeout(() => setVisible(false), 320);
  };

  // Frame-lock the letterpress ink opacity to the burn line crossing the center (video time 0..8s)
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    const fadeStart = 2.5;
    const fadeEnd = 4.6;
    if (t <= fadeStart) {
      setTextOpacity(1);
      setTextLift(0);
    } else if (t >= fadeEnd) {
      setTextOpacity(0);
      setTextLift(-18);
    } else {
      const p = (t - fadeStart) / (fadeEnd - fadeStart);
      setTextOpacity(1 - p);
      setTextLift(-18 * p);
    }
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
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        onError={() => setVisible(false)}
        className="h-full w-full object-cover"
      />

      {/* Letterpress typography etched on the cream cotton paper */}
      <div
        className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center px-6 text-center"
        style={{
          opacity: textOpacity,
          transform: `translateY(${textLift}px)`,
          transition: "opacity 120ms linear, transform 120ms linear",
        }}
      >
        <span className="mb-3 font-serif text-sm italic tracking-[0.28em] text-[#8E6D3B] sm:text-base">
          MP.
        </span>
        <span className="h-px w-16 bg-[#8E6D3B]/60 mb-5" />
        <p className="font-serif text-[clamp(1.75rem,4.6vw,3.6rem)] font-semibold uppercase leading-[1.08] tracking-[0.14em] text-[#1A1612]/90">
          S S MANIKANDA
          <span className="block text-[#7A5B2B]">PRABU</span>
        </p>
        <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.34em] text-[#4E4538]/80 sm:text-[11px]">
          Software Developer &nbsp;·&nbsp; Portfolio Edition
        </span>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="pointer-events-auto fixed bottom-6 right-6 z-[121] rounded-full border border-[#1A1612]/25 bg-[#08090B]/70 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3F0E9] backdrop-blur-md transition hover:border-[#C6A46A] hover:text-[#C6A46A]"
      >
        Skip
      </button>
    </div>
  );
}
