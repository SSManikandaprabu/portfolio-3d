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

  // Dreamy slow-motion deep-ocean breathing wave (smooth, zero kinks)
  const wv = time * j.pulseSpeed + j.phase;
  const s1 = Math.sin(wv);
  // Subtle rounded bell contraction (0..1)
  const contract = Math.pow((s1 + 1) * 0.5, 1.8);
  const dh = j.drawHeight;
  const baseW = dh * (iw / ih);

  const shSlice = ih / SLICES;
  const dhSlice = dh / SLICES;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle);
  ctx.scale(j.flip, 1);
  ctx.globalAlpha = j.opacity;

  // Per-slice bell-vs-tentacle deformation so the dome breathes while tentacles flow independently
  for (let i = 0; i < SLICES; i++) {
    const t = i / (SLICES - 1);
    let sliceW = baseW;
    let sliceY = -dh / 2 + i * dhSlice;
    let sway = 0;

    if (t < 0.44) {
      // Dome bell: top stays calm, rim gently squeezes inward then opens wide
      const rimWeight = Math.sin((t / 0.44) * Math.PI * 0.85);
      sliceW = baseW * (1.0 - contract * 0.14 * rimWeight);
      sliceY += contract * (t - 0.12) * 8.5;
    } else {
      // Oral arms & hair-thin tentacles: lag smoothly behind the bell breath like silk underwater
      const tailT = (t - 0.44) / 0.56;
      const lagWave = Math.sin(wv - tailT * 3.8);
      sway = lagWave * Math.pow(tailT, 1.25) * (j.drawHeight * 0.095);
      // Slight gentle flare as the bell opens
      const delayedOpen = Math.sin(wv - tailT * 1.4);
      sliceW = baseW * (1.0 + delayedOpen * 0.055 * tailT);
    }

    ctx.drawImage(
      img,
      0,
      i * shSlice,
      iw,
      shSlice + 0.6,
      -sliceW / 2 + sway,
      sliceY,
      sliceW,
      dhSlice + 1.0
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
    img.src = "./sprites/jellyfish-moon.png";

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
        x: width * 0.18,
        y: height * 0.54,
        vx: 0,
        vy: -0.22,
        drawHeight: 205,
        phase: 0,
        pulseSpeed: 0.78,
        opacity: 0.62,
        angle: -0.06,
        flip: 1,
      },
      {
        x: width * 0.83,
        y: height * 0.36,
        vx: 0,
        vy: -0.17,
        drawHeight: 148,
        phase: 2.6,
        pulseSpeed: 0.66,
        opacity: 0.48,
        angle: 0.06,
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
        // Hypnotic slow-motion underwater ballast: soft surge on squeeze, graceful float on relax
        const wv = time * j.pulseSpeed + j.phase;
        const surge = Math.pow(Math.max(0, Math.sin(wv)), 2.2);

        const targetVy = -0.16 - surge * 0.38;
        j.vy += (targetVy - j.vy) * 0.03;

        const currentVx = Math.sin(time * 0.22 + j.phase) * 0.18;
        j.vx += (currentVx - j.vx) * 0.02;

        if (pointerActive) {
          const dx = j.x - pointerX;
          const dy = j.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 180 && d > 1) {
            const push = (1 - d / 180) * 0.09;
            j.vx += (dx / d) * push;
            j.vy += (dy / d) * push * 0.35;
          }
        }

        j.x += j.vx;
        j.y += j.vy;
        // Soft natural ocean-current lean
        const targetAngle = j.vx * 0.38 + Math.sin(time * 0.3 + j.phase) * 0.08;
        j.angle += (targetAngle - j.angle) * 0.03;

        // Wrap smoothly from top back to bottom
        if (j.y < -j.drawHeight * 0.72) {
          j.y = height + j.drawHeight * 0.6;
          j.x =
            idx === 0
              ? width * (0.14 + Math.random() * 0.12)
              : width * (0.76 + Math.random() * 0.12);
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
