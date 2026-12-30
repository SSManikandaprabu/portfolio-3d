import { useEffect, useRef, type RefObject } from "react";

interface Tentacle {
  pts: { x: number; y: number }[];
  segLen: number;
  offset: number;
  phase: number;
  thickness: number;
  isOralArm: boolean;
}

interface Jellyfish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  phase: number;
  pulseSpeed: number;
  angle: number;
  hue: "gold" | "amber";
  tentacles: Tentacle[];
}

function createJelly(
  x: number,
  y: number,
  scale: number,
  phase: number,
  hue: "gold" | "amber"
): Jellyfish {
  const tentacles: Tentacle[] = [];

  // 4 broad lacy ruffled oral arms in center
  for (let i = 0; i < 4; i++) {
    const spread = (i / 3) * 2 - 1;
    const segs = 22;
    const segLen = (8.5 + (1 - Math.abs(spread)) * 2.2) * scale;
    const pts = [];
    for (let s = 0; s < segs; s++) {
      pts.push({ x: x + spread * 14 * scale, y: y + s * segLen });
    }
    tentacles.push({
      pts,
      segLen,
      offset: spread * 16 * scale,
      phase: i * 1.1 + phase,
      thickness: (7.2 - Math.abs(spread) * 1.8) * scale,
      isOralArm: true,
    });
  }

  // 16 whisper-thin outer marginal tentacles
  for (let i = 0; i < 16; i++) {
    const spread = (i / 15) * 2 - 1;
    const segs = 20 + (i % 4) * 3;
    const segLen = (6.8 + (i % 3) * 1.4) * scale;
    const pts = [];
    for (let s = 0; s < segs; s++) {
      pts.push({ x: x + spread * 34 * scale, y: y + s * segLen });
    }
    tentacles.push({
      pts,
      segLen,
      offset: spread * 36 * scale,
      phase: i * 0.55 + phase,
      thickness: (0.7 + (i % 2) * 0.35) * scale,
      isOralArm: false,
    });
  }

  return {
    x,
    y,
    vx: 0,
    vy: -0.28 * scale,
    scale,
    phase,
    pulseSpeed: 1.38 + (hue === "gold" ? 0.12 : -0.1),
    angle: 0,
    hue,
    tentacles,
  };
}

function drawJelly(ctx: CanvasRenderingContext2D, j: Jellyfish, time: number) {
  const sc = j.scale;
  const pulse = Math.sin(time * j.pulseSpeed + j.phase);
  const contract = Math.pow((pulse + 1) * 0.5, 1.3);
  const bellW = (44 - contract * 10) * sc;
  const bellH = (31 + contract * 8) * sc;

  const primary = j.hue === "gold" ? "246, 212, 146" : "238, 168, 92";
  const warm = j.hue === "gold" ? "214, 168, 92" : "198, 112, 54";
  const core = j.hue === "gold" ? "255, 244, 216" : "255, 224, 178";

  // 1. Whisper-thin outer marginal tentacles
  ctx.save();
  ctx.lineCap = "round";
  j.tentacles.forEach((t) => {
    if (t.isOralArm) return;
    const last = t.pts[t.pts.length - 1];
    const grad = ctx.createLinearGradient(t.pts[0].x, t.pts[0].y, last.x, last.y);
    grad.addColorStop(0, `rgba(${core}, 0.42)`);
    grad.addColorStop(0.35, `rgba(${primary}, 0.24)`);
    grad.addColorStop(0.75, `rgba(${warm}, 0.10)`);
    grad.addColorStop(1, `rgba(${warm}, 0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = t.thickness;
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

  // 2. Lacy ruffled translucent oral arms (filled silky ribbons!)
  j.tentacles.forEach((t) => {
    if (!t.isOralArm) return;
    const n = t.pts.length;
    ctx.save();
    ctx.beginPath();
    for (let s = 0; s < n; s++) {
      const p = t.pts[s];
      const frac = s / (n - 1);
      const ruffle = (1 - frac * 0.72) * t.thickness * (0.7 + 0.55 * Math.sin(s * 1.4 - time * 3.8 + t.phase));
      if (s === 0) ctx.moveTo(p.x - ruffle, p.y);
      else ctx.lineTo(p.x - ruffle, p.y);
    }
    for (let s = n - 1; s >= 0; s--) {
      const p = t.pts[s];
      const frac = s / (n - 1);
      const ruffle = (1 - frac * 0.72) * t.thickness * (0.7 + 0.55 * Math.cos(s * 1.3 - time * 3.6 + t.phase));
      ctx.lineTo(p.x + ruffle, p.y);
    }
    ctx.closePath();

    const last = t.pts[n - 1];
    const grad = ctx.createLinearGradient(t.pts[0].x, t.pts[0].y, last.x, last.y);
    grad.addColorStop(0, `rgba(${core}, 0.34)`);
    grad.addColorStop(0.35, `rgba(${primary}, 0.22)`);
    grad.addColorStop(0.8, `rgba(${warm}, 0.08)`);
    grad.addColorStop(1, `rgba(${warm}, 0)`);
    ctx.fillStyle = grad;
    ctx.fill();

    // Fine luminous edge vein down the center of each oral arm
    ctx.strokeStyle = `rgba(${core}, 0.22)`;
    ctx.lineWidth = 0.7 * sc;
    ctx.beginPath();
    ctx.moveTo(t.pts[0].x, t.pts[0].y);
    for (let s = 1; s < n - 2; s++) {
      ctx.lineTo(t.pts[s].x, t.pts[s].y);
    }
    ctx.stroke();
    ctx.restore();
  });

  // 3. Soft bioluminescent aura & layered glass dome bell
  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle);

  const aura = ctx.createRadialGradient(0, -bellH * 0.3, 4, 0, -bellH * 0.3, bellW * 2.1);
  aura.addColorStop(0, `rgba(${primary}, 0.18)`);
  aura.addColorStop(0.45, `rgba(${warm}, 0.07)`);
  aura.addColorStop(1, `rgba(${warm}, 0)`);
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -bellH * 0.3, bellW * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Inner dark sub-umbrella cavity for real 3D bell depth
  const cavityGrad = ctx.createRadialGradient(0, -bellH * 0.1, 2, 0, 2 * sc, bellW * 0.95);
  cavityGrad.addColorStop(0, `rgba(${warm}, 0.26)`);
  cavityGrad.addColorStop(0.6, "rgba(18, 12, 8, 0.32)");
  cavityGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cavityGrad;
  ctx.beginPath();
  ctx.ellipse(0, 3 * sc, bellW * 0.86, 12 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer translucent scalloped dome bell
  const lobes = 10;
  ctx.beginPath();
  ctx.moveTo(-bellW, 4 * sc);
  ctx.bezierCurveTo(-bellW * 1.05, -bellH * 1.08, -bellW * 0.42, -bellH * 1.44, 0, -bellH * 1.44);
  ctx.bezierCurveTo(bellW * 0.42, -bellH * 1.44, bellW * 1.05, -bellH * 1.08, bellW, 4 * sc);
  // Delicate scalloped margin across bottom rim
  for (let i = lobes; i > 0; i--) {
    const x1 = ((i - 0.5) / lobes) * 2 - 1;
    const x2 = ((i - 1) / lobes) * 2 - 1;
    ctx.quadraticCurveTo(
      x1 * bellW,
      (9.5 - Math.abs(x1) * 2.5) * sc,
      x2 * bellW,
      (3.5 + (1 - Math.abs(x2)) * 2.5) * sc
    );
  }
  ctx.closePath();

  const bellGrad = ctx.createRadialGradient(-bellW * 0.16, -bellH * 0.72, 2, 0, -bellH * 0.2, bellW * 1.25);
  bellGrad.addColorStop(0, `rgba(${core}, 0.56)`);
  bellGrad.addColorStop(0.32, `rgba(${primary}, 0.34)`);
  bellGrad.addColorStop(0.72, `rgba(${warm}, 0.18)`);
  bellGrad.addColorStop(1, `rgba(${core}, 0.08)`);
  ctx.fillStyle = bellGrad;
  ctx.fill();

  // Crisp glowing rim highlight
  ctx.strokeStyle = `rgba(${core}, 0.52)`;
  ctx.lineWidth = 1.05 * sc;
  ctx.stroke();

  // Internal glowing horseshoe gonads (signature of real translucent jellyfish!)
  ctx.strokeStyle = `rgba(${core}, 0.38)`;
  ctx.lineWidth = 2.6 * sc;
  [-0.36, -0.12, 0.12, 0.36].forEach((ox, gi) => {
    ctx.beginPath();
    ctx.arc(
      bellW * ox,
      -bellH * (0.48 + (gi === 1 || gi === 2 ? 0.14 : 0)),
      5.5 * sc,
      Math.PI * 0.85,
      Math.PI * 2.15
    );
    ctx.stroke();
  });

  // Fine radial umbrella canals
  ctx.strokeStyle = `rgba(${core}, 0.16)`;
  ctx.lineWidth = 0.7 * sc;
  for (let c = -3; c <= 3; c++) {
    ctx.beginPath();
    ctx.moveTo(0, -bellH * 1.26);
    ctx.quadraticCurveTo(bellW * (c / 3.4) * 0.75, -bellH * 0.65, bellW * (c / 3.6) * 0.9, 3.5 * sc);
    ctx.stroke();
  }

  // Glossy specular top highlight
  ctx.fillStyle = `rgba(255, 252, 240, 0.24)`;
  ctx.beginPath();
  ctx.ellipse(-bellW * 0.22, -bellH * 0.96, bellW * 0.28, bellH * 0.16, -0.28, 0, Math.PI * 2);
  ctx.fill();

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
      createJelly(width * 0.2, height * 0.56, 1.12, 0, "gold"),
      createJelly(width * 0.82, height * 0.34, 0.82, 2.3, "amber"),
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

      jellies.forEach((j, idx) => {
        const pulse = Math.sin(time * j.pulseSpeed + j.phase);
        const thrust = Math.max(0, pulse) * 0.52 * j.scale;

        j.vy += (-0.26 * j.scale - thrust - j.vy) * 0.036;
        j.vx += (Math.sin(time * 0.42 + j.phase) * 0.32 - j.vx) * 0.03;

        if (pointerActive) {
          const dx = j.x - pointerX;
          const dy = j.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d < 220 && d > 1) {
            const push = (1 - d / 220) * 0.22;
            j.vx += (dx / d) * push;
            j.vy += (dy / d) * push * 0.7;
          }
        }

        j.x += j.vx;
        j.y += j.vy;
        j.angle = Math.max(-0.28, Math.min(0.28, j.vx * 0.24));

        if (j.y < -220) {
          j.y = height + 160;
          j.x = idx === 0 ? width * (0.14 + Math.random() * 0.16) : width * (0.72 + Math.random() * 0.16);
        }
        if (j.x < -120) j.x = width + 90;
        if (j.x > width + 120) j.x = -90;

        const cosA = Math.cos(j.angle);
        const sinA = Math.sin(j.angle);
        const bellContraction = 1 - Math.pow((pulse + 1) * 0.5, 1.3) * 0.2;

        j.tentacles.forEach((t) => {
          const ox = t.offset * bellContraction;
          t.pts[0].x = j.x + ox * cosA;
          t.pts[0].y = j.y + ox * sinA + 4 * j.scale;
          for (let s = 1; s < t.pts.length; s++) {
            const prev = t.pts[s - 1];
            const curr = t.pts[s];
            curr.x += Math.sin(time * 2.0 + s * 0.38 + t.phase) * 0.28;
            curr.y += 0.55 * j.scale;
            const ang = Math.atan2(curr.y - prev.y, curr.x - prev.x);
            curr.x = prev.x + Math.cos(ang) * t.segLen;
            curr.y = prev.y + Math.sin(ang) * t.segLen;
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
