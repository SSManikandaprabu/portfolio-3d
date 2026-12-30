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

  // Real asymmetric jellyfish swim cycle: fast squeeze (jet thrust) -> slow wide expansion (coast)
  const raw = (time * j.pulseSpeed + j.phase) % (Math.PI * 2);
  const norm = raw / (Math.PI * 2); // 0..1
  // 0..0.28 = brisk bell squeeze; 0.28..1.0 = slow graceful relaxation
  const contract =
    norm < 0.28
      ? Math.sin((norm / 0.28) * Math.PI * 0.5)
      : Math.cos(((norm - 0.28) / 0.72) * Math.PI * 0.5);

  const bellScaleX = 1.0 - contract * 0.20;
  const bellScaleY = 1.0 + contract * 0.14;
  const dh = j.drawHeight * bellScaleY;
  const dw = dh * (iw / ih) * bellScaleX;

  const shSlice = ih / SLICES;
  const dhSlice = dh / SLICES;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle);
  ctx.scale(j.flip, 1);
  ctx.globalAlpha = j.opacity;

  // Bell squeezes cleanly; oral arms & gossamer tentacles lag & billow behind each thrust
  for (let i = 0; i < SLICES; i++) {
    const t = i / (SLICES - 1);
    const waveWeight = Math.max(0, (t - 0.26) / 0.74);
    const lag = Math.sin(time * j.pulseSpeed * 1.15 - t * 5.6 + j.phase);
    const sway = lag * Math.pow(waveWeight, 1.35) * (j.drawHeight * 0.085);
    // Squeeze bell rim tightly during contraction, flare tentacles wide during relaxation
    const sliceWidth =
      t < 0.36
        ? 1.0 - contract * 0.14 * (t / 0.36)
        : 1.0 + (1 - contract) * 0.16 * waveWeight;

    ctx.drawImage(
      img,
      0,
      i * shSlice,
      iw,
      shSlice + 0.6,
      (-dw * sliceWidth) / 2 + sway,
      -dh / 2 + i * dhSlice,
      dw * sliceWidth,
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
        x: width * 0.19,
        y: height * 0.56,
        vx: 0,
        vy: -0.32,
        drawHeight: 205,
        phase: 0,
        pulseSpeed: 1.45,
        opacity: 0.62,
        angle: 0,
        flip: 1,
      },
      {
        x: width * 0.83,
        y: height * 0.34,
        vx: 0,
        vy: -0.24,
        drawHeight: 148,
        phase: 2.3,
        pulseSpeed: 1.25,
        opacity: 0.48,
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
        // Real asymmetric jellyfish propulsion: quick upward jet pulse -> long graceful coast
        const raw = (time * j.pulseSpeed + j.phase) % (Math.PI * 2);
        const norm = raw / (Math.PI * 2);
        const isThrust = norm < 0.28;
        const thrustStrength = isThrust ? Math.sin((norm / 0.28) * Math.PI) : 0;

        // Sharp upward surge during contraction, near-weightless hover/glide during relaxation
        j.vy += thrustStrength * -0.145;
        j.vy -= 0.008; // gentle buoyancy
        j.vy *= isThrust ? 0.965 : 0.94;

        // Subtle lazy sideways arc matching natural ocean current
        j.vx += (Math.sin(time * 0.34 + j.phase) * 0.22 - j.vx) * 0.025;

        if (pointerActive) {
          const dx = j.x - pointerX;
          const dy = j.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 190 && d > 1) {
            const push = (1 - d / 190) * 0.16;
            j.vx += (dx / d) * push;
            j.vy += (dy / d) * push * 0.55;
          }
        }

        j.x += j.vx;
        j.y += j.vy;
        const tilt = Math.sin(time * 0.42 + j.phase) * 0.12;
        j.angle = Math.max(-0.28, Math.min(0.28, j.vx * 0.26 + tilt));

        // Wrap smoothly from top back to bottom
        if (j.y < -j.drawHeight * 0.72) {
          j.y = height + j.drawHeight * 0.6;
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
