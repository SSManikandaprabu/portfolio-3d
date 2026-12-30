import { useEffect, useRef, type RefObject } from "react";

interface Jellyfish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  phase: number;
  pulseSpeed: number;
  angle: number;
  tentacles: { pts: { x: number; y: number }[]; len: number; offset: number }[];
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  seed: number;
}

function createJelly(x: number, y: number, scale: number, phase: number): Jellyfish {
  const numT = 7;
  const tentacles = [];
  for (let i = 0; i < numT; i++) {
    const spread = numT === 1 ? 0 : (i / (numT - 1)) * 2 - 1;
    const pts = [];
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      pts.push({ x: x + spread * 24 * scale, y: y + s * 10 * scale });
    }
    tentacles.push({
      pts,
      len: (7.5 + (1 - Math.abs(spread)) * 5.2) * scale,
      offset: spread * 26 * scale,
    });
  }
  return {
    x,
    y,
    vx: 0,
    vy: -0.35 * scale,
    scale,
    phase,
    pulseSpeed: 1.55 + Math.random() * 0.35,
    angle: 0,
    tentacles,
  };
}

function drawJelly(ctx: CanvasRenderingContext2D, j: Jellyfish, time: number) {
  const sc = j.scale;
  const pulse = Math.sin(time * j.pulseSpeed + j.phase);
  const bellW = (34 + pulse * 6.5) * sc;
  const bellH = (26 - pulse * 4.5) * sc;

  // Silky trailing tentacles (drawn behind bell)
  ctx.save();
  ctx.lineCap = "round";
  j.tentacles.forEach((t, ti) => {
    const alpha = (0.28 + (1 - Math.abs(ti - 3) / 3.5) * 0.16);
    const grad = ctx.createLinearGradient(t.pts[0].x, t.pts[0].y, t.pts[t.pts.length - 1].x, t.pts[t.pts.length - 1].y);
    grad.addColorStop(0, `rgba(244, 210, 146, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(198, 164, 106, ${(alpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, "rgba(198, 164, 106, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = (ti === 3 ? 2.1 : 1.25) * sc;
    ctx.beginPath();
    ctx.moveTo(t.pts[0].x, t.pts[0].y);
    for (let s = 1; s < t.pts.length; s++) {
      const prev = t.pts[s - 1];
      const curr = t.pts[s];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
    }
    ctx.stroke();
  });
  ctx.restore();

  // Soft outer radial aura around bell (no ctx.filter needed!)
  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle);

  const aura = ctx.createRadialGradient(0, -bellH * 0.25, 2, 0, -bellH * 0.25, bellW * 1.9);
  aura.addColorStop(0, "rgba(244, 210, 146, 0.20)");
  aura.addColorStop(0.5, "rgba(198, 164, 106, 0.06)");
  aura.addColorStop(1, "rgba(198, 164, 106, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -bellH * 0.25, bellW * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Translucent champagne-gold dome bell
  const bellGrad = ctx.createRadialGradient(0, -bellH * 0.55, 2, 0, 0, bellW * 1.15);
  bellGrad.addColorStop(0, "rgba(255, 244, 218, 0.52)");
  bellGrad.addColorStop(0.45, "rgba(224, 184, 114, 0.30)");
  bellGrad.addColorStop(1, "rgba(198, 164, 106, 0.06)");

  ctx.beginPath();
  ctx.moveTo(-bellW, 4 * sc);
  ctx.bezierCurveTo(-bellW * 1.04, -bellH * 1.08, -bellW * 0.35, -bellH * 1.32, 0, -bellH * 1.32);
  ctx.bezierCurveTo(bellW * 0.35, -bellH * 1.32, bellW * 1.04, -bellH * 1.08, bellW, 4 * sc);
  ctx.quadraticCurveTo(bellW * 0.45, 11 * sc, 0, 5 * sc);
  ctx.quadraticCurveTo(-bellW * 0.45, 11 * sc, -bellW, 4 * sc);
  ctx.closePath();
  ctx.fillStyle = bellGrad;
  ctx.fill();

  // Delicate luminous rim edge
  ctx.strokeStyle = "rgba(255, 238, 198, 0.46)";
  ctx.lineWidth = 1.1 * sc;
  ctx.stroke();

  // Internal bioluminescent filaments
  ctx.strokeStyle = "rgba(255, 232, 178, 0.24)";
  ctx.lineWidth = 0.85 * sc;
  [-0.45, 0, 0.45].forEach((off) => {
    ctx.beginPath();
    ctx.moveTo(0, -bellH * 0.95);
    ctx.quadraticCurveTo(bellW * off * 1.1, -bellH * 0.35, bellW * off * 0.65, 3 * sc);
    ctx.stroke();
  });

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

    const jellies: Jellyfish[] = [
      createJelly(width * 0.22, height * 0.56, 1.05, 0),
      createJelly(width * 0.82, height * 0.36, 0.78, 2.4),
    ];

    const wisps: SmokeWisp[] = [];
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

      // 1. Silky rising pearl-gray incense smoke ribbon (left-bottom origin)
      if (wisps.length < 62 && Math.random() < 0.72) {
        const originX = width * 0.14 + Math.sin(time * 0.9) * 20;
        wisps.push({
          x: originX,
          y: height + 10,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -(0.75 + Math.random() * 0.55),
          r: 18 + Math.random() * 20,
          life: 0,
          maxLife: 240 + Math.random() * 110,
          seed: Math.random() * Math.PI * 2,
        });
      }

      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i];
        w.life += 1;
        if (w.life >= w.maxLife || w.y < -120) {
          wisps.splice(i, 1);
          continue;
        }
        const prog = w.life / w.maxLife;
        // Graceful curl sway + interactive swirl around cursor
        w.vx += Math.sin(time * 1.1 + w.y * 0.008 + w.seed) * 0.014;
        if (pointerActive) {
          const dx = w.x - pointerX;
          const dy = w.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 165 && d > 2) {
            const f = (1 - d / 165) * 0.22;
            w.vx += (dx / d) * f - (dy / d) * f * 0.65;
            w.vy += (dy / d) * f * 0.35;
          }
        }
        w.vx *= 0.97;
        w.x += w.vx;
        w.y += w.vy;
        const rad = w.r + prog * 48;
        const alpha = Math.sin(prog * Math.PI) * 0.075;

        const g = ctx.createRadialGradient(w.x, w.y, 2, w.x, w.y, rad);
        g.addColorStop(0, `rgba(243, 240, 233, ${alpha.toFixed(4)})`);
        g.addColorStop(0.6, `rgba(198, 184, 158, ${(alpha * 0.45).toFixed(4)})`);
        g.addColorStop(1, "rgba(198, 184, 158, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(w.x, w.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Two floating champagne-gold jellyfish with fluid tentacle physics
      jellies.forEach((j, idx) => {
        const pulse = Math.sin(time * j.pulseSpeed + j.phase);
        const thrust = Math.max(0, pulse) * 0.48 * j.scale;

        // Gentle upward float + graceful side sway
        j.vy += (-0.28 * j.scale - thrust - j.vy) * 0.035;
        j.vx += (Math.sin(time * 0.45 + j.phase) * 0.32 - j.vx) * 0.03;

        // Drift softly away when cursor comes close
        if (pointerActive) {
          const dx = j.x - pointerX;
          const dy = j.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 210 && d > 1) {
            const push = (1 - d / 210) * 0.24;
            j.vx += (dx / d) * push;
            j.vy += (dy / d) * push * 0.7;
          }
        }

        j.x += j.vx;
        j.y += j.vy;
        j.angle = Math.max(-0.32, Math.min(0.32, j.vx * 0.24));

        // Wrap gracefully when drifting past top edge
        if (j.y < -150) {
          j.y = height + 130;
          j.x = idx === 0 ? width * (0.18 + Math.random() * 0.14) : width * (0.72 + Math.random() * 0.16);
        }
        if (j.x < -100) j.x = width + 80;
        if (j.x > width + 100) j.x = -80;

        // Update trailing silk tentacles
        const cosA = Math.cos(j.angle);
        const sinA = Math.sin(j.angle);
        j.tentacles.forEach((t) => {
          const anchorX = j.x + t.offset * cosA;
          const anchorY = j.y + t.offset * sinA + 4 * j.scale;
          t.pts[0].x = anchorX;
          t.pts[0].y = anchorY;
          for (let s = 1; s < t.pts.length; s++) {
            const prev = t.pts[s - 1];
            const curr = t.pts[s];
            // Soft trailing drift + fluid wave
            curr.x += Math.sin(time * 2.1 + s * 0.55 + j.phase + t.offset * 0.05) * 0.35;
            curr.y += 0.45 * j.scale;
            const ang = Math.atan2(curr.y - prev.y, curr.x - prev.x);
            curr.x = prev.x + Math.cos(ang) * t.len;
            curr.y = prev.y + Math.sin(ang) * t.len;
          }
        });

        drawJelly(ctx, j, time);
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
    />
  );
}
