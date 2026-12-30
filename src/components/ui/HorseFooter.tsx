import { useEffect, useRef, useState } from "react";
import { PROFILE } from "../../data/profile";

const HORSE_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260928_144832_2b6b23aa-4416-4fcb-9df4-132349c59edc.mp4";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export function HorseFooter({ reducedMotion }: { reducedMotion: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [interacted, setInteracted] = useState(false);
  const [boosted, setBoosted] = useState(false);

  const stateRef = useRef({
    targetX: 0,
    currentX: 0,
    lastPointerX: 0,
    dir: 1,
    speed: 1,
    targetSpeed: 1,
    hover: false,
    boostUntil: 0,
    dust: [] as DustParticle[],
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !video || !canvas || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnDust = (x: number, y: number, count: number, boostDir: number) => {
      for (let i = 0; i < count; i++) {
        stateRef.current.dust.push({
          x: x + (Math.random() - 0.5) * 60,
          y: y + (Math.random() - 0.5) * 26,
          vx: -boostDir * (1.2 + Math.random() * 2.8) + (Math.random() - 0.5) * 1.4,
          vy: -(0.6 + Math.random() * 1.9),
          r: 1.2 + Math.random() * 2.8,
          life: 0,
          maxLife: 34 + Math.random() * 28,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const dx = e.clientX - stateRef.current.lastPointerX;
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.targetX = relX * 72;
      stateRef.current.hover = true;

      if (Math.abs(dx) > 2) {
        stateRef.current.targetSpeed = Math.min(2.1, 1.05 + Math.abs(dx) * 0.045);
        const localX = e.clientX - rect.left;
        const localY = Math.min(rect.height - 16, Math.max(rect.height * 0.55, e.clientY - rect.top));
        if (Math.random() < 0.45) spawnDust(localX, localY, 2, 1);
      }
      setInteracted(true);
    };

    const onPointerLeave = () => {
      stateRef.current.hover = false;
      stateRef.current.targetX = 0;
      stateRef.current.targetSpeed = 1;
    };

    const onClick = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = Math.min(rect.height - 20, Math.max(rect.height * 0.5, e.clientY - rect.top));
      stateRef.current.boostUntil = performance.now() + 1800;
      spawnDust(localX, localY, 18, stateRef.current.dir);
      setInteracted(true);
      setBoosted(true);
      window.setTimeout(() => setBoosted(false), 1800);
    };

    wrap.addEventListener("pointermove", onPointerMove, { passive: true });
    wrap.addEventListener("pointerleave", onPointerLeave);
    wrap.addEventListener("click", onClick);

    let rafId = 0;
    let inView = false;
    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      const s = stateRef.current;
      const now = performance.now();
      const isBoost = now < s.boostUntil;

      // Smoothly ease horizontal parallax & gallop speed
      s.currentX += (s.targetX - s.currentX) * 0.07;
      const desiredSpeed = isBoost ? 2.35 : s.hover ? s.targetSpeed : 1.0;
      s.speed += (desiredSpeed - s.speed) * 0.08;
      s.targetSpeed += (1.0 - s.targetSpeed) * 0.04;

      if (Math.abs(video.playbackRate - s.speed) > 0.02) {
        video.playbackRate = Math.max(0.6, Math.min(2.6, s.speed));
      }

      const scale = isBoost ? 1.08 : s.hover ? 1.04 : 1.0;
      video.style.transform = `translate3d(${s.currentX.toFixed(1)}px, 0, 0) scale(${scale})`;
      video.style.filter = isBoost
        ? "invert(1) sepia(0.38) brightness(1.08) contrast(1.26)"
        : s.hover
        ? "invert(1) sepia(0.28) brightness(1.02) contrast(1.22)"
        : "invert(1) sepia(0.20) brightness(0.92) contrast(1.16)";

      // Render gold hoof-dust particles
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = s.dust.length - 1; i >= 0; i--) {
          const p = s.dust[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            s.dust.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.015;
          p.vx *= 0.97;
          const alpha = (1 - p.life / p.maxLife) * 0.65;
          ctx.fillStyle = `rgba(218, 182, 114, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView) {
          video.play().catch(() => {});
          if (!rafId) rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0 }
    );
    io.observe(wrap);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      wrap.removeEventListener("click", onClick);
    };
  }, [reducedMotion]);

  return (
    <footer className="relative overflow-hidden border-t border-white/12 bg-[#050608] pt-8">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 pb-4 font-mono text-[11px] tracking-[0.2em] text-[#92949A] sm:flex-row lg:px-12">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}
        </p>
        <p className="text-[#C6A46A]">{PROFILE.positioning.toUpperCase()}</p>
      </div>

      {/* Interactive running horse silhouette stage */}
      <div
        ref={wrapRef}
        className="relative mx-auto -mt-2 h-48 w-full cursor-pointer select-none overflow-hidden sm:h-60 md:h-72"
        title="Move cursor to steer & accelerate · Click to gallop"
      >
        <video
          ref={videoRef}
          src={HORSE_VIDEO_URL}
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          className="h-full w-full object-cover object-[50%_40%] opacity-90 transition-opacity duration-300"
          style={{
            filter: "invert(1) sepia(0.20) brightness(0.92) contrast(1.16)",
            mixBlendMode: "screen",
            willChange: "transform, filter",
          }}
        />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#050608] to-transparent" />

        {/* Poetic sign-off quote resting in the dark sky above the stagecoach */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-3 z-10 flex flex-col items-center px-6 text-center transition-all duration-500 sm:top-5 ${
            boosted ? "scale-[1.03] opacity-100" : "opacity-85"
          }`}
        >
          <p
            className={`font-serif text-lg italic tracking-[0.02em] transition-colors duration-500 sm:text-2xl ${
              boosted ? "text-[#F4D28E]" : "text-[#F3F0E9]/90"
            }`}
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.85)" }}
          >
            “Onward — to the next thing worth building.”
          </p>
          <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.3em] text-[#C6A46A]/80">
            S S Manikanda Prabu
          </span>
        </div>

        <div
          className={`pointer-events-none absolute bottom-3 right-6 hidden rounded-full bg-[#050608]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] backdrop-blur-sm transition-opacity duration-500 sm:block ${
            boosted
              ? "text-[#C6A46A] opacity-100"
              : interacted
              ? "text-[#92949A]/80 opacity-60"
              : "text-[#F3F0E9]/85 opacity-100"
          }`}
        >
          {boosted ? "GALLOP BOOST" : "MOVE · CLICK TO GALLOP"}
        </div>
      </div>
    </footer>
  );
}
