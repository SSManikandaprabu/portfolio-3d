import { useEffect, useRef, type RefObject } from "react";

interface SpriteJelly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drawHeight: number;
  phase: number;
  pulseSpeed: number;
  opacity: number;
  angle: number;
  flip: number;
}

const SLICES = 28;

function drawPulsingJelly(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  j: SpriteJelly,
  time: number
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const pulse = Math.sin(time * j.pulseSpeed + j.phase);
  const bellScaleX = 1.0 - pulse * 0.085;
  const dh = j.drawHeight * (1.0 + pulse * 0.04);
  const dw = dh * (iw / ih) * bellScaleX;

  const shSlice = ih / SLICES;
  const dhSlice = dh / SLICES;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle);
  ctx.scale(j.flip, 1);
  ctx.globalAlpha = j.opacity;

  // Bell stays poised; lower lacy oral arms & tentacles undulate smoothly
  for (let i = 0; i < SLICES; i++) {
    const t = i / (SLICES - 1);
    const waveWeight = Math.max(0, (t - 0.16) / 0.84);
    const amp = Math.pow(waveWeight, 1.55) * (j.drawHeight * 0.055);
    const sway = Math.sin(time * 2.5 - t * 4.8 + j.phase) * amp;
    const widthCurve = t < 0.28 ? 1.0 + pulse * 0.045 * (1 - t / 0.28) : 1.0;

    ctx.drawImage(
      img,
      0,
      i * shSlice,
      iw,
      shSlice + 0.6,
      (-dw * widthCurve) / 2 + sway,
      -dh / 2 + i * dhSlice,
      dw * widthCurve,
      dhSlice + 0.8
    );
  }

  ctx.restore();
}

export function JellyfishSmokeCanvas({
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
    img.src = "./sprites/jellyfish-gold.png";

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 800;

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

    const jellies: SpriteJelly[] = [
      {
        x: width * 0.19,
        y: height * 0.56,
        vx: 0,
        vy: -0.35,
        drawHeight: 330,
        phase: 0,
        pulseSpeed: 1.45,
        opacity: 0.72,
        angle: 0,
        flip: 1,
      },
      {
        x: width * 0.83,
        y: height * 0.34,
        vx: 0,
        vy: -0.25,
        drawHeight: 235,
        phase: 2.3,
        pulseSpeed: 1.25,
        opacity: 0.56,
        angle: 0,
        flip: -1,
      },
    ];

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let time = 0;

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

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      time += 0.016;
      ctx.clearRect(0, 0, width, height);
      if (!ready) return;

      jellies.forEach((j, idx) => {
        const pulse = Math.sin(time * j.pulseSpeed + j.phase);
        const thrust = Math.max(0, pulse) * 0.42;

        j.vy += (-0.28 - thrust - j.vy) * 0.032;
        j.vx += (Math.sin(time * 0.38 + j.phase) * 0.28 - j.vx) * 0.03;

        if (pointerActive) {
          const dx = j.x - pointerX;
          const dy = j.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 210 && d > 1) {
            const push = (1 - d / 210) * 0.2;
            j.vx += (dx / d) * push;
            j.vy += (dy / d) * push * 0.65;
          }
        }

        j.x += j.vx;
        j.y += j.vy;
        j.angle = Math.max(-0.22, Math.min(0.22, j.vx * 0.18));

        // Wrap smoothly from top back to bottom
        if (j.y < -j.drawHeight * 0.65) {
          j.y = height + j.drawHeight * 0.55;
          j.x =
            idx === 0
              ? width * (0.14 + Math.random() * 0.14)
              : width * (0.74 + Math.random() * 0.14);
        }
        if (j.x < -120) j.x = width + 90;
        if (j.x > width + 120) j.x = -90;

        drawPulsingJelly(ctx, img, j, time);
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
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
