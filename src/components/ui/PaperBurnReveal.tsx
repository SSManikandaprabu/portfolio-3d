import { useEffect, useRef, useState } from "react";

interface PaperBurnRevealProps {
  reducedMotion: boolean;
}

export function PaperBurnReveal({ reducedMotion }: PaperBurnRevealProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fading, setFading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [markOpacity, setMarkOpacity] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || !visible || fading) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    // Snap immediately to top so the burn always reveals the particle hero
    window.scrollTo({ top: 0, behavior: "auto" });

    // Lock scroll cleanly while the burn runs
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
    if (video && !startedRef.current) {
      startedRef.current = true;
      video.currentTime = 0;
      video.playbackRate = 2.0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setMarkOpacity(0);
          setFading(true);
          window.setTimeout(() => setVisible(false), 260);
        });
      }
    }

    return () => {
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockKeys);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [reducedMotion, visible, fading]);

  // Safety fallback: fade out cleanly if the video stalls or takes too long
  useEffect(() => {
    if (reducedMotion || !visible || fading) return;
    const safety = window.setTimeout(() => {
      setMarkOpacity(0);
      setFading(true);
      window.setTimeout(() => setVisible(false), 260);
    }, videoReady ? 4400 : 8000);
    return () => window.clearTimeout(safety);
  }, [reducedMotion, visible, fading, videoReady]);

  if (!visible) return null;

  const dismiss = () => {
    setMarkOpacity(0);
    setFading(true);
    window.setTimeout(() => setVisible(false), 260);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!videoReady && v.currentTime > 0) {
      setVideoReady(true);
    }
    if (v.currentTime >= 3.2) {
      setMarkOpacity(0);
    } else if (v.currentTime >= 1.8) {
      setMarkOpacity(1 - (v.currentTime - 1.8) / 1.4);
    }
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] overflow-hidden transition-opacity duration-300 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Instant opaque cream-paper cover so the hero never flashes before the WebM buffers */}
      {!videoReady && (
        <div className="pointer-events-none absolute inset-0 bg-[#E3DDD2]">
          <img
            src="./burning-paper-poster.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <video
        ref={videoRef}
        src="./burning-paper-reveal.webm"
        muted
        playsInline
        preload="auto"
        onPlaying={() => setVideoReady(true)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        onError={dismiss}
        className={`relative h-full w-full object-cover transition-opacity duration-150 ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Minimal antique-gold editorial stamp placed on the upper paper (never overlaps particle hero) */}
      {markOpacity > 0.01 && (
        <div
          className="pointer-events-none fixed inset-x-0 top-[18%] flex flex-col items-center text-center transition-opacity duration-200"
          style={{ opacity: markOpacity }}
        >
          <span className="font-serif text-5xl font-medium italic tracking-[0.06em] text-[#7A5B2B] sm:text-6xl">
            MP.
          </span>
          <span className="mt-3 h-px w-14 bg-[#7A5B2B]/55" />
          <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#3F362B]/80">
            Portfolio Edition &nbsp;·&nbsp; 2026
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={dismiss}
        className="pointer-events-auto fixed bottom-6 left-1/2 z-[121] -translate-x-1/2 rounded-full border border-[#1A1612]/25 bg-[#08090B]/80 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3F0E9] backdrop-blur-md transition hover:border-[#C6A46A] hover:text-[#C6A46A] sm:bottom-auto sm:left-auto sm:right-6 sm:top-6 sm:translate-x-0 sm:px-4 sm:py-1.5"
      >
        Skip
      </button>
    </div>
  );
}
