import { useEffect, useRef } from "react";

interface HeroTopoContoursProps {
  reducedMotion: boolean;
}

/**
 * Lightweight animated topographic contour lines in ultra-subtle
 * Gold -> Rose-Pink -> Lavender tint that gently morph like breathing terrain
 * and subtly shift with the cursor — tying directly into the hero coordinates.
 */
export function HeroTopoContours({ reducedMotion }: HeroTopoContoursProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const ringCount = isMobile ? 9 : 14;
    const segments = isMobile ? 72 : 112;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const onPointerMove = (e: PointerEvent) => {
      tx = (e.clientX / width - 0.5) * 2;
      ty = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);

    let rafId = 0;
    let inView = true;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = reducedMotion ? 0 : (now - startTime) * 0.00028;

      mx += (tx - mx) * 0.035;
      my += (ty - my) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + mx * 26;
      const cy = height * 0.45 + my * 18;
      const baseScale = Math.min(width, height) * (isMobile ? 0.34 : 0.40);

      for (let r = 0; r < ringCount; r++) {
        const progress = r / Math.max(1, ringCount - 1);
        const radius = baseScale * (0.28 + progress * 1.48);

        // Smooth horizontal-ish Gold -> Rose -> Lavender stroke gradient
        const grad = ctx.createLinearGradient(
          cx - radius * 1.35,
          cy,
          cx + radius * 1.35,
          cy
        );
        const alpha = (0.115 - progress * 0.068) * (r % 3 === 0 ? 1.35 : 0.9);
        grad.addColorStop(0, `rgba(255, 214, 122, ${alpha.toFixed(4)})`);
        grad.addColorStop(0.5, `rgba(255, 112, 184, ${(alpha * 0.95).toFixed(4)})`);
        grad.addColorStop(1, `rgba(196, 181, 253, ${alpha.toFixed(4)})`);

        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          // Organic multi-octave contour displacement
          const n1 = Math.sin(theta * 3 + t * 1.6 + r * 0.42) * 0.14;
          const n2 = Math.cos(theta * 5 - t * 1.1 + r * 0.27) * 0.075;
          const n3 = Math.sin(theta * 2 + t * 0.8 - r * 0.55) * 0.09;
          const disp = 1 + n1 + n2 + n3;

          const rx = radius * 1.52 * disp;
          const ry = radius * 0.88 * disp;
          const x = cx + Math.cos(theta) * rx + mx * progress * -14;
          const y = cy + Math.sin(theta) * ry + my * progress * -10;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = r % 3 === 0 ? 1.1 : 0.7;
        ctx.stroke();
      }
    };

    const loop = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }
      draw(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    draw(performance.now());

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !reducedMotion && !rafId) {
          rafId = window.requestAnimationFrame(loop);
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
