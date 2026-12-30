import { useEffect, useRef, type RefObject } from "react";

interface ShimmerMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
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
  bank: number;
}

function realWingFlap(time: number, rate: number, phase: number, resting: boolean): number {
  if (resting) {
    // Slow lazy sunbathing open-close breath while resting
    return 0.62 + Math.sin(time * 0.85 + phase) * 0.28;
  }
  // Real Morpho flight cycle: brisk upstroke -> smooth open-wing soaring glide -> soft downstroke
  const cycle = ((time * rate + phase) % (Math.PI * 2)) / (Math.PI * 2); // 0..1
  if (cycle < 0.24) {
    // Smooth fold up
    const t = cycle / 0.24;
    return 1.0 - Math.sin(t * Math.PI * 0.5) * 0.64;
  }
  if (cycle < 0.44) {
    // Soft spread down
    const t = (cycle - 0.24) / 0.2;
    return 0.36 + Math.sin(t * Math.PI * 0.5) * 0.64;
  }
  // Graceful soaring glide with wings wide open!
  return 0.96 + Math.sin((cycle - 0.44) * Math.PI * 1.8) * 0.04;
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

  const flap = realWingFlap(time, b.flapRate, b.flapPhase, resting);
  // Subtle perspective skew/foreshortening on wingbeat + gentle body bob
  const liftY = resting ? 0 : (1 - flap) * -5.5;
  const scaleBody = resting ? 1.0 : 0.96 + flap * 0.06;

  // 1. Soft depth shadow below butterfly (moves further away as it lifts higher!)
  if (shadow) {
    const shOff = resting ? 8 : 26 + (1 - flap) * 14;
    ctx.save();
    ctx.translate(b.x + shOff * 0.72, b.y + shOff);
    ctx.rotate(b.angle + Math.PI / 2);
    ctx.globalAlpha = (resting ? 0.22 : 0.13) * b.opacity;
    ctx.save();
    ctx.scale(flap * 0.96, 0.96);
    ctx.drawImage(shadow, 0, 0, halfW, ih, -drawHalfW, -dh / 2, drawHalfW, dh);
    ctx.restore();
    ctx.save();
    ctx.scale(flap * 0.96, 0.96);
    ctx.drawImage(shadow, halfW, 0, halfW, ih, 0, -dh / 2, drawHalfW, dh);
    ctx.restore();
    ctx.restore();
  }

  // 2. Iridescent Blue Morpho body + split hinged wings
  ctx.save();
  ctx.translate(b.x, b.y + liftY);
  ctx.rotate(b.angle + Math.PI / 2 + b.bank * 0.22);
  ctx.scale(scaleBody, scaleBody);
  ctx.globalAlpha = b.opacity;

  // Slight bank asymmetry makes turning look genuinely 3D
  const leftFlap = Math.max(0.28, Math.min(1.0, flap * (1 + b.bank * 0.14)));
  const rightFlap = Math.max(0.28, Math.min(1.0, flap * (1 - b.bank * 0.14)));

  // Left wing
  ctx.save();
  ctx.scale(leftFlap, 1);
  ctx.drawImage(img, 0, 0, halfW, ih, -drawHalfW, -dh / 2, drawHalfW, dh);
  ctx.restore();

  // Right wing
  ctx.save();
  ctx.scale(rightFlap, 1);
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
      x: width * (0.10 + Math.random() * 0.80),
      y: height * (0.08 + Math.random() * 0.84),
    });

    const p1 = pickTarget();
    const p2 = pickTarget();
    const butterflies: Butterfly[] = [
      {
        x: width * 0.78,
        y: height * 0.16,
        vx: 0,
        vy: 0,
        tx: p1.x,
        ty: p1.y,
        angle: Math.PI * 0.8,
        speed: 1.15,
        wingSpan: 114,
        flapPhase: 0,
        flapRate: 3.1,
        restUntil: 0,
        nextPick: 0,
        opacity: 0.88,
        bank: 0,
      },
      {
        x: width * 0.22,
        y: height * 0.52,
        tx: p2.x,
        ty: p2.y,
        vx: 0,
        vy: 0,
        angle: -0.35,
        speed: 0.92,
        wingSpan: 76,
        flapPhase: 2.4,
        flapRate: 3.45,
        restUntil: 0,
        nextPick: 0,
        opacity: 0.62,
        bank: 0,
      },
    ];

    const motes: ShimmerMote[] = [];

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button")) return;
      const rect = section.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const now = performance.now();
      butterflies.forEach((b) => {
        if (Math.hypot(b.x - cx, b.y - cy) < 260) {
          b.restUntil = 0;
          b.tx = Math.max(90, Math.min(width - 90, b.x + (b.x - cx) * 1.4));
          b.ty = Math.max(90, Math.min(height - 90, b.y + (b.y - cy) * 1.4));
          b.nextPick = now + 3200;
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

      // Delicate iridescent dust motes left sparingly behind wingbeats
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += 1;
        if (m.life >= m.maxLife) {
          motes.splice(i, 1);
          continue;
        }
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.98;
        m.vy += 0.008;
        const a = (1 - m.life / m.maxLife) * 0.45;
        ctx.fillStyle = `rgba(148, 214, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      butterflies.forEach((b) => {
        const resting = now < b.restUntil;

        if (!resting) {
          const dx = b.tx - b.x;
          const dy = b.ty - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 48 || now > b.nextPick) {
            if (Math.random() < 0.48 && dist < 56) {
              b.restUntil = now + 2600 + Math.random() * 2200;
            }
            const next = pickTarget();
            b.tx = next.x;
            b.ty = next.y;
            b.nextPick = now + 6800 + Math.random() * 4200;
          } else {
            const desiredAng = Math.atan2(dy, dx);
            let diff = desiredAng - b.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const turn = Math.max(-0.032, Math.min(0.032, diff * 0.028));
            const weave = Math.sin(time * 2.1 + b.flapPhase) * 0.018;
            b.angle += turn + weave;
            b.bank += (Math.max(-1, Math.min(1, diff * 1.4)) - b.bank) * 0.05;

            const flap = realWingFlap(time, b.flapRate, b.flapPhase, false);
            const glideBoost = 0.72 + flap * 0.42;
            b.x += Math.cos(b.angle) * b.speed * glideBoost;
            b.y += Math.sin(b.angle) * b.speed * glideBoost;

            if (motes.length < 28 && Math.random() < 0.09) {
              motes.push({
                x: b.x + (Math.random() - 0.5) * b.wingSpan * 0.5,
                y: b.y + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.25,
                r: 0.9 + Math.random() * 1.3,
                life: 0,
                maxLife: 45 + Math.random() * 35,
              });
            }
          }
        } else {
          b.bank *= 0.94;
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
