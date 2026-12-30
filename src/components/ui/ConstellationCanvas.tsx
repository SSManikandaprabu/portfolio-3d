import { useEffect, useRef, type RefObject } from "react";

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mag: number; // 0..1 brightness
  twinklePhase: number;
  twinkleRate: number;
  color: string;
  major: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function ConstellationCanvas({
  reducedMotion,
  sectionRef,
}: {
  reducedMotion: boolean;
  sectionRef: RefObject<HTMLElement>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 800;

    const makeStars = (): Star[] => {
      const count = window.innerWidth < 768 ? 55 : 95;
      const palette = ["#FFF7E6", "#F6D99C", "#E8EEFF", "#F3F0E9", "#D7C298"];
      return Array.from({ length: count }, () => {
        const major = Math.random() < 0.14;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.09,
          r: major ? 1.5 + Math.random() * 1.1 : 0.65 + Math.random() * 0.85,
          mag: major ? 0.82 + Math.random() * 0.18 : 0.32 + Math.random() * 0.45,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleRate: 1.2 + Math.random() * 2.2,
          color: palette[(Math.random() * palette.length) | 0],
          major,
        };
      });
    };

    let stars: Star[] = [];
    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = makeStars();
    };
    resize();
    window.addEventListener("resize", resize);

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let meteor: Meteor | null = null;
    let nextMeteor = 3.5;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let inView = false;
    let time = 0;

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Subtle drifting astronomical starfield
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
        if (s.y < -10) s.y = height + 10;
        if (s.y > height + 10) s.y = -10;
      }

      // Delicate constellation threads between nearby stars (brighter & gold near cursor!)
      const linkDist = window.innerWidth < 768 ? 115 : 145;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        const da = pointerActive ? Math.hypot(a.x - pointerX, a.y - pointerY) : 9999;
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < linkDist) {
            const db = pointerActive ? Math.hypot(b.x - pointerX, b.y - pointerY) : 9999;
            const nearCursor = Math.min(da, db) < 210;
            const baseA = (1 - d / linkDist) * (nearCursor ? 0.34 : 0.075);
            if (baseA < 0.015) continue;
            ctx.strokeStyle = nearCursor
              ? `rgba(222, 186, 118, ${baseA.toFixed(3)})`
              : `rgba(243, 240, 233, ${baseA.toFixed(3)})`;
            ctx.lineWidth = nearCursor ? 0.85 : 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Hair-thin golden tether to cursor for interactive observatory feel
        if (pointerActive && da < 175) {
          const ta = (1 - da / 175) * 0.28;
          ctx.strokeStyle = `rgba(244, 210, 146, ${ta.toFixed(3)})`;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointerX, pointerY);
          ctx.stroke();
        }
      }

      // Render crisp twinkling stars + delicate 4-point diffraction spikes on major stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const tw = 0.72 + 0.28 * Math.sin(time * s.twinkleRate + s.twinklePhase);
        const alpha = Math.min(1, s.mag * tw);

        if (s.major) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, s.r * 5.2);
          glow.addColorStop(0, `rgba(255, 240, 206, ${(alpha * 0.52).toFixed(3)})`);
          glow.addColorStop(1, "rgba(255, 240, 206, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 5.2, 0, Math.PI * 2);
          ctx.fill();

          // Subtle real-telescope cross diffraction spike
          const sp = s.r * 4.8 * tw;
          ctx.strokeStyle = `rgba(255, 244, 218, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.55;
          ctx.beginPath();
          ctx.moveTo(s.x - sp, s.y);
          ctx.lineTo(s.x + sp, s.y);
          ctx.moveTo(s.x, s.y - sp);
          ctx.lineTo(s.x, s.y + sp);
          ctx.stroke();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Occasional delicate shooting star streaking gracefully across the observatory sky
      if (!meteor && time > nextMeteor) {
        meteor = {
          x: width * (0.15 + Math.random() * 0.65),
          y: height * (0.04 + Math.random() * 0.25),
          vx: 7.5 + Math.random() * 4.0,
          vy: 2.6 + Math.random() * 1.8,
          life: 0,
          maxLife: 38 + Math.random() * 18,
        };
        nextMeteor = time + 7 + Math.random() * 7;
      }

      if (meteor) {
        meteor.life += 1;
        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        const p = meteor.life / meteor.maxLife;
        const a = Math.sin(p * Math.PI) * 0.72;
        const tailLen = 95;
        const ang = Math.atan2(meteor.vy, meteor.vx);
        const tx = meteor.x - Math.cos(ang) * tailLen;
        const ty = meteor.y - Math.sin(ang) * tailLen;
        const grad = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 246, 224, ${a.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(218, 184, 118, ${(a * 0.5).toFixed(3)})`);
        grad.addColorStop(1, "rgba(218, 184, 118, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        if (meteor.life >= meteor.maxLife) meteor = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0 }
    );
    io.observe(section);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reducedMotion, sectionRef]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
