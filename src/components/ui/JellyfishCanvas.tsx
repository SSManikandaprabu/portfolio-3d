import { useEffect, useRef, type RefObject } from "react";

interface Jellyfish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  phase: number;
  pulseFreq: number;
  tilt: number;
  hue: string; // inner warm glow rgb
  rim: string; // translucent outer bell rgb
  tentacles: number;
  arms: number;
  opacity: number;
}

function createJellyfish(
  x: number,
  y: number,
  scale: number,
  hue: string,
  rim: string,
  opacity: number
): Jellyfish {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -0.25 - Math.random() * 0.2,
    scale,
    phase: Math.random() * Math.PI * 2,
    pulseFreq: 1.55 + Math.random() * 0.45,
    tilt: (Math.random() - 0.5) * 0.22,
    hue,
    rim,
    tentacles: Math.round(11 + scale * 6),
    arms: 4,
    opacity,
  };
}

function drawJellyfish(
  ctx: CanvasRenderingContext2D,
  j: Jellyfish,
  time: number
) {
  const s = j.scale;
  const pulse = Math.sin(time * j.pulseFreq + j.phase);
  // Bell contracts narrow/tall on thrust, relaxes wide/soft on glide
  const bellW = (44 - pulse * 7.5) * s;
  const bellH = (32 + pulse * 6.5) * s;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.tilt + Math.sin(time * 0.55 + j.phase) * 0.08);
  ctx.globalAlpha = j.opacity;

  // 1. Hair-thin undulating trailing tentacles
  for (let i = 0; i < j.tentacles; i++) {
    const t = j.tentacles === 1 ? 0 : (i / (j.tentacles - 1)) * 2 - 1;
    const anchorX = t * bellW * 0.88;
    const len = (115 + (1 - Math.abs(t)) * 85 + Math.sin(i * 2.1) * 28) * s;
    const segs = 12;

    const grad = ctx.createLinearGradient(anchorX, 4 * s, anchorX, len);
    grad.addColorStop(0, `rgba(${j.rim}, 0.42)`);
    grad.addColorStop(0.5, `rgba(${j.hue}, 0.22)`);
    grad.addColorStop(1, `rgba(${j.hue}, 0.0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = (0.75 + (1 - Math.abs(t)) * 0.4) * s;
    ctx.beginPath();
    ctx.moveTo(anchorX, 2 * s);
    for (let k = 1; k <= segs; k++) {
      const f = k / segs;
      const sway =
        Math.sin(time * 1.9 + j.phase + i * 0.7 - f * 4.2) * (10 + f * 22) * s -
        j.vx * f * 18;
      ctx.lineTo(anchorX + sway, f * len);
    }
    ctx.stroke();
  }

  // 2. Flowing translucent ribbon oral arms (center ruffled silk)
  for (let a = 0; a < j.arms; a++) {
    const t = (a / (j.arms - 1)) * 2 - 1;
    const ax = t * bellW * 0.34;
    const armLen = (88 + (a % 2) * 34) * s;
    const grad = ctx.createLinearGradient(ax, 0, ax, armLen);
    grad.addColorStop(0, `rgba(255, 246, 224, 0.55)`);
    grad.addColorStop(0.45, `rgba(${j.hue}, 0.28)`);
    grad.addColorStop(1, `rgba(${j.hue}, 0.0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = (3.8 - Math.abs(t) * 0.8) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ax, 0);
    for (let k = 1; k <= 10; k++) {
      const f = k / 10;
      const wave =
        Math.sin(time * 2.2 + j.phase + a * 1.4 - f * 4.8) * (7 + f * 15) * s -
        j.vx * f * 14;
      ctx.lineTo(ax + wave, f * armLen);
    }
    ctx.stroke();
  }

  // 3. Soft bioluminescent inner halo
  const halo = ctx.createRadialGradient(
    0,
    -bellH * 0.32,
    4 * s,
    0,
    -bellH * 0.25,
    bellW * 1.45
  );
  halo.addColorStop(0, `rgba(${j.hue}, 0.26)`);
  halo.addColorStop(0.55, `rgba(${j.hue}, 0.08)`);
  halo.addColorStop(1, `rgba(${j.hue}, 0.0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -bellH * 0.28, bellW * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // 4. Glassy translucent bell dome
  const bellPath = () => {
    ctx.beginPath();
    ctx.moveTo(-bellW, 2 * s);
    ctx.bezierCurveTo(
      -bellW * 1.05,
      -bellH * 1.15,
      -bellW * 0.38,
      -bellH * 1.38,
      0,
      -bellH * 1.38
    );
    ctx.bezierCurveTo(
      bellW * 0.38,
      -bellH * 1.38,
      bellW * 1.05,
      -bellH * 1.15,
      bellW,
      2 * s
    );
    // Scalloped soft underside rim
    const scallops = 6;
    for (let k = scallops; k > 0; k--) {
      const x1 = ((k / scallops) * 2 - 1) * bellW;
      const x2 = (((k - 1) / scallops) * 2 - 1) * bellW;
      const mx = (x1 + x2) * 0.5;
      ctx.quadraticCurveTo(mx, (8 + pulse * 1.5) * s, x2, 2 * s);
    }
    ctx.closePath();
  };

  bellPath();
  const domeGrad = ctx.createRadialGradient(
    0,
    -bellH * 0.72,
    3 * s,
    0,
    -bellH * 0.32,
    bellW * 1.1
  );
  domeGrad.addColorStop(0, `rgba(255, 248, 232, 0.52)`);
  domeGrad.addColorStop(0.42, `rgba(${j.hue}, 0.24)`);
  domeGrad.addColorStop(0.85, `rgba(${j.rim}, 0.14)`);
  domeGrad.addColorStop(1, `rgba(${j.rim}, 0.34)`);
  ctx.fillStyle = domeGrad;
  ctx.fill();

  // Delicate luminous rim highlight
  ctx.strokeStyle = `rgba(255, 244, 218, 0.42)`;
  ctx.lineWidth = 1.1 * s;
  ctx.stroke();

  // 5. Internal glowing clover/radial canals inside the bell
  ctx.save();
  bellPath();
  ctx.clip();
  ctx.strokeStyle = `rgba(255, 238, 198, 0.22)`;
  ctx.lineWidth = 1.0 * s;
  for (let c = -3; c <= 3; c++) {
    ctx.beginPath();
    ctx.moveTo(0, -bellH * 1.15);
    ctx.quadraticCurveTo(
      c * bellW * 0.28,
      -bellH * 0.65,
      c * bellW * 0.26,
      2 * s
    );
    ctx.stroke();
  }
  // Soft inner amber core glow
  const core = ctx.createRadialGradient(0, -bellH * 0.55, 2 * s, 0, -bellH * 0.55, bellW * 0.52);
  core.addColorStop(0, `rgba(255, 234, 185, 0.55)`);
  core.addColorStop(1, `rgba(${j.hue}, 0.0)`);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, -bellH * 0.55, bellW * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function JellyfishCanvas({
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
    let height = section.clientHeight || 680;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const jellies: Jellyfish[] = [
      createJellyfish(width * 0.78, height * 0.48, 1.18, "232, 196, 120", "243, 240, 233", 0.78),
      createJellyfish(width * 0.22, height * 0.72, 0.84, "244, 198, 152", "255, 245, 228", 0.62),
      createJellyfish(width * 0.56, height * 0.88, 0.62, "218, 184, 146", "243, 240, 233", 0.48),
    ];

    let pointerX = -9999;
    let pointerY = -9999;
    let time = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, textarea")) return;
      const rect = section.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      jellies.forEach((j) => {
        const dx = j.x - cx;
        const dy = j.y - cy;
        const d = Math.max(40, Math.hypot(dx, dy));
        if (d < 360) {
          j.vx += (dx / d) * 1.45;
          j.vy += (dy / d) * 1.1 - 0.6;
        }
      });
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("click", onClick);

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

      jellies.forEach((j) => {
        const pulseThrust = Math.max(0, Math.sin(time * j.pulseFreq + j.phase));
        j.vy -= pulseThrust * 0.012;
        j.vx += Math.sin(time * 0.45 + j.phase) * 0.004;

        // Gentle cursor avoidance so jellyfish glide gracefully around your hand
        const dx = j.x - pointerX;
        const dy = j.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 170 && dist > 1) {
          const push = (1 - dist / 170) * 0.075;
          j.vx += (dx / dist) * push;
          j.vy += (dy / dist) * push;
        }

        // Gentle water drag
        j.vx *= 0.985;
        j.vy *= 0.985;
        // Clamp upward drift speed
        j.vy = Math.max(-1.6, Math.min(0.6, j.vy - 0.004));

        j.x += j.vx;
        j.y += j.vy;
        j.tilt = Math.max(-0.32, Math.min(0.32, j.vx * 0.16));

        // Wrap smoothly around section bounds
        const pad = 210 * j.scale;
        if (j.y < -pad) {
          j.y = height + pad * 0.6;
          j.x = width * (0.15 + Math.random() * 0.7);
        }
        if (j.x < -120) j.x = width + 100;
        if (j.x > width + 120) j.x = -100;

        drawJellyfish(ctx, j, time);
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
      section.removeEventListener("click", onClick);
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
