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
  const frameReadyRef = useRef(false);

  const removeStaticCover = () => {
    const cover = document.getElementById("instant-paper-cover");
    if (cover) cover.remove();
  };

  const markVideoFrameReady = () => {
    if (frameReadyRef.current) return;
    frameReadyRef.current = true;
    setVideoReady(true);
    removeStaticCover();
  };

  const finishReveal = () => {
    removeStaticCover();
    setMarkOpacity(0);
    setFading(true);
    window.setTimeout(() => setVisible(false), 260);
  };

  useEffect(() => {
    if (reducedMotion || !visible || fading) {
      if (reducedMotion || !visible) {
        removeStaticCover();
      }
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
    let rvfcId: number | null = null;
    if (video && !startedRef.current) {
      startedRef.current = true;
      video.currentTime = 0;
      video.playbackRate = 2.0;

      // Only reveal transparent video AFTER the browser has literally painted a decoded frame
      const vWithRvfc = video as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: () => void) => number;
        cancelVideoFrameCallback?: (id: number) => void;
      };
      if (typeof vWithRvfc.requestVideoFrameCallback === "function") {
        rvfcId = vWithRvfc.requestVideoFrameCallback(() => {
          markVideoFrameReady();
        });
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          finishReveal();
        });
      }
    }

    return () => {
      if (
        rvfcId !== null &&
        video &&
        typeof (video as HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void })
          .cancelVideoFrameCallback === "function"
      ) {
        (video as HTMLVideoElement & { cancelVideoFrameCallback: (id: number) => void })
          .cancelVideoFrameCallback(rvfcId);
      }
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
      finishReveal();
    }, videoReady ? 4400 : 8000);
    return () => window.clearTimeout(safety);
  }, [reducedMotion, visible, fading, videoReady]);

  if (!visible) return null;

  const dismiss = () => {
    finishReveal();
  };

  const handleLoadedData = () => {
    const v = videoRef.current;
    if (!v) return;
    // Fallback for browsers without requestVideoFrameCallback
    const hasRvfc = typeof (v as HTMLVideoElement & { requestVideoFrameCallback?: unknown })
      .requestVideoFrameCallback === "function";
    if (!hasRvfc && v.readyState >= 2) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => markVideoFrameReady());
      });
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    // Ultimate safety fallback if neither rvfc nor loadeddata fired
    if (!frameReadyRef.current && v.readyState >= 2 && v.currentTime >= 0.08) {
      markVideoFrameReady();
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
      {/* Instant opaque cream-paper cover kept until the first real video frame is painted */}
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
        onLoadedData={handleLoadedData}
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        onError={dismiss}
        className={`relative h-full w-full object-cover ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Hanging photorealistic Spider-Man on a crisp silky thread on the upper-left cream paper */}
      {markOpacity > 0.01 && (
        <div
          className="pointer-events-none fixed left-[4%] top-0 flex origin-top flex-col items-center transition-opacity duration-200 sm:left-[11%] md:left-[17%]"
          style={{
            opacity: markOpacity,
            animation: "spideyDropAndSway 3.8s cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
        >
          {/* Silky web dragline seamlessly joining the thread between his feet */}
          <div
            className="w-[2px] bg-gradient-to-b from-white/70 via-white/95 to-white shadow-[0_0_6px_rgba(63,54,43,0.22)]"
            style={{ height: "clamp(64px, 14vh, 128px)" }}
          />
          <img
            src="./sprites/spidey-hang.png"
            alt=""
            className="-mt-[4px] w-[108px] select-none drop-shadow-[0_14px_24px_rgba(26,22,18,0.24)] sm:w-[138px] md:w-[162px]"
          />
          <style>{`
            @keyframes spideyDropAndSway {
              0% {
                transform: translateY(-110%) rotate(-5deg);
              }
              24% {
                transform: translateY(0%) rotate(4deg);
              }
              52% {
                transform: translateY(0%) rotate(-3deg);
              }
              78% {
                transform: translateY(0%) rotate(1.8deg);
              }
              100% {
                transform: translateY(0%) rotate(-0.8deg);
              }
            }
          `}</style>
        </div>
      )}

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
