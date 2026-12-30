import { useEffect, useRef, type RefObject } from "react";

interface Butterfly {
  x: number;
  y: number;
  tx: number;
  ty: number;
  angle: number;
  speed: number;
  wingSpan: number;
  flapPhase: number;
  flapRate: number;
  restUntil: number;
  nextPick: number;
  opacity: number;
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  shadow: HTMLCanvasElement | null,
  b: Butterfly,
  time: number,
  resting: boolean
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const dw = b.wingSpan;
  const dh = dw * (ih / iw);
  const halfW = iw / 2;
  const drawHalfW = dw / 2;

  // Real asymmetric butterfly wing-beat: brisk downstroke, slightly softer upstroke
  const flap = resting
    ? 0.72 + Math.sin(time * 1.1 + b.flapPhase) * 0.14
    : 0.22 + 0.78 * Math.abs(Math.sin(time * b.flapRate + b.flapPhase));

  // Subtle vertical lift bob synced to wing-beat
  const liftY = resting ? 0 : Math.sin(time * b.flapRate * 2 + b.flapPhase) * 3.5;

  // 1. Pre-rendered soft depth shadow (no ctx.filter per frame!)
  if (shadow) {
    ctx.save();
    ctx.translate(b.x + 18, b.y + 26 + liftY * 0.4);
    ctx.rotate(b.angle + Math.PI / 2);
    ctx.globalAlpha = (resting ? 0.18 : 0.14) * b.opacity;
    // Left wing shadow
    ctx.save();
    ctx.scale(flap, 1);
    ctx.drawImage(shadow, 0, 0, halfW, ih, -drawHalfW, -dh / 2, drawHalfW, dh);
    ctx.restore();
    // Right wing shadow
    ctx.save();
    ctx.scale(flap, 1);
    ctx.drawImage(shadow, halfW, 0, halfW, ih, 0, -dh / 2, drawHalfW, dh);
    ctx.restore();
    ctx.restore();
  }

  // 2. Crisp photorealistic Blue Morpho butterfly (split-wing 3D foreshortening!)
  ctx.save();
  ctx.translate(b.x, b.y + liftY);
  ctx.rotate(b.angle + Math.PI / 2);
  ctx.globalAlpha = b.opacity;

  // Left wing hinges at x=0
  ctx.save();
  ctx.scale(flap, 1);
  ctx.drawImage(img, 0, 0, halfW, ih, -drawHalfW, -dh / 2, drawHalfW, dh);
  ctx.restore();

  // Right wing hinges at x=0
  ctx.save();
  ctx.scale(flap, 1);
  ctx.drawImage(img, halfW, 0, halfW, ih, 0, -dh / 2, drawHalfW, dh);
  ctx.restore();

  ctx.restore();
}

export function ButterflyCanvas({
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
    let shadow: HTMLCanvasElement | null = null;
    let ready = false;
    img.onload = () => {
      const off = document.createElement("canvas");
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(img, 0, 0);
        octx.globalCompositeOperation = "source-in";
        octx.fillStyle = "#000000";
        octx.fillRect(0, 0, off.width, off.height);
        shadow = off;
      }
      ready = true;
    };
    img.src = "./sprites/morpho-butterfly.png";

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

    const pickTarget = () => ({
      x: width * (0.08 + Math.random() * 0.84),
      y: height * (0.06 + Math.random() * 0.88),
    });

    const p1 = pickTarget();
    const p2 = pickTarget();
    const butterflies: Butterfly[] = [
      {
        x: width * 0.78,
        y: height * 0.14,
        tx: p1.x,
        ty: p1.y,
        angle: Math.PI * 0.8,
        speed: 1.45,
        wingSpan: 92,
        flapPhase: 0,
        flapRate: 4.8,
        restUntil: 0,
        nextPick: 0,
        opacity: 0.92,
      },
      {
        x: width * 0.22,
        y: height * 0.48,
        tx: p2.x,
        ty: p2.y,
        angle: -0.4,
        speed: 1.15,
        wingSpan: 64,
        flapPhase: 2.1,
        flapRate: 5.4,
        restUntil: 0,
        nextPick: 0,
        opacity: 0.76,
      },
    ];

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button")) return;
      const rect = section.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const now = performance.now();
      // Gently scare nearby butterfly into fluttering away
      butterflies.forEach((b) => {
        if (Math.hypot(b.x - cx, b.y - cy) < 260) {
          b.restUntil = 0;
          b.tx = Math.max(80, Math.min(width - 80, b.x + (b.x - cx) * 1.4));
          b.ty = Math.max(80, Math.min(height - 80, b.y + (b.y - cy) * 1.4));
          b.nextPick = now + 2600;
        }
      });
    };
    section.addEventListener("click", onClick);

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
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);
      if (!ready) return;

      butterflies.forEach((b) => {
        const resting = now < b.restUntil;

        if (!resting) {
          const dx = b.tx - b.x;
          const dy = b.ty - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 42 || now > b.nextPick) {
            // Brief serene landing rest (~1.8–3.2s) before fluttering to next project card
            if (Math.random() < 0.45 && dist < 50) {
              b.restUntil = now + 1800 + Math.random() * 1400;
            }
            const next = pickTarget();
            b.tx = next.x;
            b.ty = next.y;
            b.nextPick = now + 5200 + Math.random() * 3400;
          } else {
            const desiredAng = Math.atan2(dy, dx);
            let diff = desiredAng - b.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            // Gentle fluttering weave
            const weave = Math.sin(time * 3.1 + b.flapPhase) * 0.04;
            b.angle += Math.max(-0.055, Math.min(0.055, diff * 0.04)) + weave;

            // Speed surges subtly on downstroke
            const surge = 0.72 + 0.56 * Math.abs(Math.sin(time * b.flapRate + b.flapPhase));
            b.x += Math.cos(b.angle) * b.speed * surge;
            b.y += Math.sin(b.angle) * b.speed * surge;
          }
        }

        drawButterfly(ctx, img, shadow, b, time, resting);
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
      section.removeEventListener("click", onClick);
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
