import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(() => {
    if (reducedMotion || typeof window === "undefined") return false;
    // Don't play the full-screen burn over deep-linked #section URLs or mid-page reloads
    if (window.location.hash && window.location.hash !== "#front") return false;
    return true;
  });
  const [fading, setFading] = useState(false);
  const [textOpacity, setTextOpacity] = useState(1);
  const [textLift, setTextLift] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (reducedMotion || !visible) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    // Ensure the burn always reveals the top hero cleanly
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    // Lock page scroll via overflow AND event cancellation while burn is active
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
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
      video.playbackRate = 1.45;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setVisible(false);
        });
      }
    }

    // Hard safety fallback so the overlay can never stay stuck
    const safety = window.setTimeout(() => {
      setFading(true);
      window.setTimeout(() => setVisible(false), 380);
    }, 8500);

    return () => {
      window.clearTimeout(safety);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockKeys);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reducedMotion, visible]);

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
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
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
        <span className="mb-5 h-px w-16 bg-[#8E6D3B]/60" />
        <p className="font-serif text-[clamp(1.75rem,4.6vw,3.6rem)] font-semibold uppercase leading-[1.08] tracking-[0.14em] text-[#1A1612]/90">
          S S MANIKANDA
          <span className="block text-[#7A5B2B]">PRABU</span>
        </p>
        <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.34em] text-[#4E4538]/80 sm:text-[11px]">
          Software Developer &nbsp;·&nbsp; Portfolio Edition
        </span>
      </div>

      {/* Positioned top-right to avoid overlapping bottom-bar navigation links */}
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
