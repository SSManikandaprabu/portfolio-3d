import { useEffect, useRef, type RefObject } from "react";

interface Leaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  swayPhase: number;
  swayAmp: number;
  swayRate: number;
  tiltPhase: number;
  tiltRate: number;
  opacity: number;
  depth: number;
}

export function GoldLeavesCanvas({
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

    const img = new Image();
    let ready = false;
    img.onload = () => {
      ready = true;
    };
    img.src = "./sprites/gold-leaf.png";

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 1800;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = window.innerWidth < 768 ? 6 : 11;
    const leaves: Leaf[] = Array.from({ length: count }, (_, i) => {
      const depth = 0.55 + Math.random() * 0.65;
      return {
        x: Math.random() * width,
        y: (i / count) * height + Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.42 + depth * 0.48,
        size: 30 + depth * 34,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.014,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayRate: 0.75 + Math.random() * 0.65,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltRate: 1.0 + Math.random() * 0.9,
        opacity: 0.32 + depth * 0.36,
        depth,
      };
    });

    let pointerX = -9999;
    let pointerY = -9999;
    let lastPX = -9999;
    let windX = 0;
    let pointerActive = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (lastPX > -1000) {
        windX += (x - lastPX) * 0.06;
        windX = Math.max(-3.2, Math.min(3.2, windX));
      }
      lastPX = x;
      pointerX = x;
      pointerY = y;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
      lastPX = -9999;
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
      windX *= 0.96;
      ctx.clearRect(0, 0, width, height);
      if (!ready) return;

      leaves.forEach((lf) => {
        // Gentle falling pendulum sway
        const sway = Math.sin(time * lf.swayRate + lf.swayPhase) * lf.swayAmp;
        lf.vx += (sway + windX * 0.25 * lf.depth - lf.vx) * 0.04;

        // Soft cursor gust scatter
        if (pointerActive) {
          const dx = lf.x - pointerX;
          const dy = lf.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 170 && d > 1) {
            const gust = (1 - d / 170) * 0.22 * lf.depth;
            lf.vx += (dx / d) * gust;
            lf.vy += (dy / d) * gust * 0.4;
            lf.rotSpeed += (dx > 0 ? 1 : -1) * 0.0008;
          }
        }

        // Gentle settle back toward terminal fall speed & calm tumble
        lf.vy += (0.42 + lf.depth * 0.48 - lf.vy) * 0.03;
        lf.rotSpeed *= 0.992;
        lf.x += lf.vx;
        lf.y += lf.vy;
        lf.rot += lf.rotSpeed;

        // Wrap gracefully top/bottom/sides
        if (lf.y > height + 80) {
          lf.y = -70;
          lf.x = Math.random() * width;
        }
        if (lf.x < -90) lf.x = width + 70;
        if (lf.x > width + 90) lf.x = -70;

        // 3D tumbling foreshorten as leaf catches air
        const flipX = 0.28 + 0.72 * Math.abs(Math.cos(time * lf.tiltRate + lf.tiltPhase));

        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        ctx.scale(flipX, 1);
        ctx.globalAlpha = lf.opacity;
        ctx.drawImage(img, -lf.size / 2, -lf.size / 2, lf.size, lf.size);
        ctx.restore();
      });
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
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}
