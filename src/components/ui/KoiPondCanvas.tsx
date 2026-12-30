import { useEffect, useRef, type RefObject } from "react";

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface SpinePoint {
  x: number;
  y: number;
}

interface KoiSpot {
  seg: number; // spine segment index
  sideOffset: number; // -1..1 across body width
  rx: number;
  ry: number;
  color: string;
}

interface KoiFish {
  spine: SpinePoint[];
  angle: number;
  speed: number;
  baseSpeed: number;
  segLen: number;
  bodyScale: number;
  phase: number;
  baseLight: string;
  baseDark: string;
  finColor: string;
  spots: KoiSpot[];
  offsetX: number;
  offsetY: number;
  opacity: number;
}

const SEGMENTS = 18;

function createKoi(
  x: number,
  y: number,
  bodyScale: number,
  baseLight: string,
  baseDark: string,
  finColor: string,
  spots: KoiSpot[],
  offsetX: number,
  offsetY: number,
  opacity = 0.88
): KoiFish {
  const segLen = 9.0 * bodyScale;
  const spine: SpinePoint[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    spine.push({ x: x - i * segLen, y });
  }
  return {
    spine,
    angle: Math.random() * Math.PI * 2,
    speed: 1.0 * bodyScale,
    baseSpeed: 1.0 * bodyScale,
    segLen,
    bodyScale,
    phase: Math.random() * Math.PI * 2,
    baseLight,
    baseDark,
    finColor,
    spots,
    offsetX,
    offsetY,
    opacity,
  };
}

function spineNormal(s: SpinePoint[], i: number): number {
  const next = s[Math.min(i + 1, SEGMENTS - 1)];
  const prev = s[Math.max(i - 1, 0)];
  return Math.atan2(prev.y - next.y, prev.x - next.x) + Math.PI / 2;
}

function widthAt(i: number, scale: number): number {
  const t = i / (SEGMENTS - 1);
  // Broader shoulders near segment 3..5, sleek taper to tail
  const profile = Math.sin(Math.pow(t, 0.52) * Math.PI);
  return profile * 16.5 * scale + 1.4 * scale;
}

function traceBody(ctx: CanvasRenderingContext2D, koi: KoiFish) {
  const s = koi.spine;
  ctx.beginPath();
  for (let i = 0; i < SEGMENTS; i++) {
    const p = s[i];
    const ang = spineNormal(s, i);
    const w = widthAt(i, koi.bodyScale);
    const x = p.x + Math.cos(ang) * w;
    const y = p.y + Math.sin(ang) * w;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = SEGMENTS - 1; i >= 0; i--) {
    const p = s[i];
    const ang = spineNormal(s, i) + Math.PI;
    const w = widthAt(i, koi.bodyScale);
    ctx.lineTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
  }
  ctx.closePath();
}

function drawFanFin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  spread: number,
  color: string,
  rays: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, color);
  grad.addColorStop(0.65, "rgba(255, 248, 232, 0.55)");
  grad.addColorStop(1, "rgba(255, 248, 232, 0.05)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.55, -spread, length, -spread * 0.62);
  ctx.quadraticCurveTo(length * 1.12, 0, length, spread * 0.62);
  ctx.quadraticCurveTo(length * 0.55, spread, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Delicate silk fin rays
  ctx.strokeStyle = "rgba(255, 250, 238, 0.35)";
  ctx.lineWidth = 0.7;
  for (let r = 0; r < rays; r++) {
    const t = rays === 1 ? 0 : (r / (rays - 1)) * 2 - 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.5, t * spread * 0.6, length * 0.96, t * spread * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKoi(ctx: CanvasRenderingContext2D, koi: KoiFish, time: number) {
  const s = koi.spine;
  const sc = koi.bodyScale;
  const head = s[0];
  const headAng = Math.atan2(head.y - s[2].y, head.x - s[2].x);

  // 1. Soft underwater drop shadow
  ctx.save();
  ctx.translate(12 * sc, 18 * sc);
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = "#000000";
  traceBody(ctx, koi);
  ctx.fill();
  ctx.restore();

  // 2. Pectoral fins (large sweeping translucent silk)
  const pec = s[4];
  const pecAng = Math.atan2(s[2].y - s[5].y, s[2].x - s[5].x);
  const pecWave = Math.sin(time * 3.9 + koi.phase) * 0.16;
  drawFanFin(ctx, pec.x, pec.y, pecAng + 1.18 + pecWave, 34 * sc, 14 * sc, koi.finColor, 7, 0.42 * koi.opacity);
  drawFanFin(ctx, pec.x, pec.y, pecAng - 1.18 - pecWave, 34 * sc, 14 * sc, koi.finColor, 7, 0.42 * koi.opacity);

  // 3. Pelvic (ventral) fins
  const pel = s[9];
  const pelAng = Math.atan2(s[7].y - s[10].y, s[7].x - s[10].x);
  drawFanFin(ctx, pel.x, pel.y, pelAng + 1.25 - pecWave * 0.5, 22 * sc, 9 * sc, koi.finColor, 5, 0.34 * koi.opacity);
  drawFanFin(ctx, pel.x, pel.y, pelAng - 1.25 + pecWave * 0.5, 22 * sc, 9 * sc, koi.finColor, 5, 0.34 * koi.opacity);

  // 4. Forked caudal (tail) fin with rays
  const tail = s[SEGMENTS - 1];
  const preTail = s[SEGMENTS - 4];
  const tailAng = Math.atan2(tail.y - preTail.y, tail.x - preTail.x);
  const tailWag = Math.sin(time * 6.4 + koi.phase) * 0.24;
  drawFanFin(ctx, tail.x, tail.y, tailAng + tailWag, 38 * sc, 21 * sc, koi.finColor, 9, 0.52 * koi.opacity);

  // 5. Base koi body (clipped so markings stay strictly inside skin!)
  ctx.save();
  ctx.globalAlpha = koi.opacity;
  traceBody(ctx, koi);
  const bodyGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
  bodyGrad.addColorStop(0, koi.baseLight);
  bodyGrad.addColorStop(0.55, koi.baseLight);
  bodyGrad.addColorStop(1, koi.baseDark);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.save();
  traceBody(ctx, koi);
  ctx.clip();

  // Authentic organic koi markings (Hi red / Yamabuki gold / Sumi ink)
  koi.spots.forEach((spot) => {
    const idx = Math.min(SEGMENTS - 1, Math.max(0, spot.seg));
    const p = s[idx];
    const norm = spineNormal(s, idx);
    const bodyW = widthAt(idx, sc);
    const sx = p.x + Math.cos(norm) * bodyW * spot.sideOffset;
    const sy = p.y + Math.sin(norm) * bodyW * spot.sideOffset;
    const tangent = norm - Math.PI / 2;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(tangent);
    ctx.fillStyle = spot.color;
    ctx.globalAlpha = 0.94 * koi.opacity;
    ctx.beginPath();
    ctx.ellipse(0, 0, spot.rx * sc, spot.ry * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Subtle scale shimmer diamond lattice along spine
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 0.7;
  for (let i = 3; i < SEGMENTS - 2; i += 2) {
    const p = s[i];
    const norm = spineNormal(s, i);
    const w = widthAt(i, sc) * 0.75;
    for (let k = -1; k <= 1; k++) {
      const cx = p.x + Math.cos(norm) * w * k * 0.55;
      const cy = p.y + Math.sin(norm) * w * k * 0.55;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2 * sc, norm - 1.1, norm + 1.1);
      ctx.stroke();
    }
  }

  // Glossy soft 3D cylinder highlight along top of body
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "#FFF9EC";
  ctx.lineWidth = 4.5 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 1; i < SEGMENTS - 3; i++) {
    if (i === 1) ctx.moveTo(s[i].x, s[i].y);
    else ctx.lineTo(s[i].x, s[i].y);
  }
  ctx.stroke();
  ctx.restore(); // end clip

  // 6. Delicate dorsal fin ridge waving along the spine
  ctx.globalAlpha = 0.34 * koi.opacity;
  ctx.strokeStyle = "rgba(255, 245, 224, 0.85)";
  ctx.lineWidth = 2.4 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 5; i < SEGMENTS - 5; i++) {
    const p = s[i];
    const n = spineNormal(s, i);
    const sway = Math.sin(time * 5.2 + i * 0.5 + koi.phase) * 3.8 * sc;
    const dx = p.x + Math.cos(n) * sway;
    const dy = p.y + Math.sin(n) * sway;
    if (i === 5) ctx.moveTo(dx, dy);
    else ctx.lineTo(dx, dy);
  }
  ctx.stroke();

  // 7. Whisker barbels at the snout
  ctx.globalAlpha = 0.65 * koi.opacity;
  ctx.strokeStyle = koi.baseLight;
  ctx.lineWidth = 1.1 * sc;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    const bx = head.x + Math.cos(headAng + side * 0.55) * 4.5 * sc;
    const by = head.y + Math.sin(headAng + side * 0.55) * 4.5 * sc;
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(
      bx + Math.cos(headAng + side * 0.95) * 8 * sc,
      by + Math.sin(headAng + side * 0.95) * 8 * sc,
      bx + Math.cos(headAng + side * 1.25) * 12 * sc,
      by + Math.sin(headAng + side * 1.25) * 12 * sc
    );
    ctx.stroke();
  });

  // 8. Glossy eyes with subtle amber iris
  [-1, 1].forEach((side) => {
    const ex = head.x + Math.cos(headAng + side * 0.95) * 7.8 * sc;
    const ey = head.y + Math.sin(headAng + side * 0.95) * 7.8 * sc;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "#E8B968";
    ctx.beginPath();
    ctx.arc(ex, ey, 2.3 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0B0C0F";
    ctx.beginPath();
    ctx.arc(ex, ey, 1.45 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(ex - 0.4 * sc, ey - 0.4 * sc, 0.55 * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function KoiPondCanvas({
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Three authentic colorful koi varieties
    const fishes: KoiFish[] = [
      // 1. Classic Sanke (Pearl white, vermilion red, sumi black)
      createKoi(
        width * 0.24,
        height * 0.34,
        1.14,
        "#FAF5EA",
        "#E5D8C1",
        "rgba(255, 224, 185, 0.8)",
        [
          { seg: 1, sideOffset: 0.05, rx: 14, ry: 12, color: "#DC3D1F" },
          { seg: 5, sideOffset: -0.25, rx: 22, ry: 13, color: "#E04A24" },
          { seg: 10, sideOffset: 0.2, rx: 17, ry: 11, color: "#CE331A" },
          { seg: 14, sideOffset: -0.1, rx: 11, ry: 7, color: "#DF4E26" },
          { seg: 4, sideOffset: 0.45, rx: 7, ry: 6, color: "#191B1F" },
          { seg: 8, sideOffset: -0.35, rx: 8, ry: 6, color: "#191B1F" },
          { seg: 12, sideOffset: 0.32, rx: 6, ry: 5, color: "#191B1F" },
        ],
        0,
        0,
        0.86
      ),
      // 2. Yamabuki & Tangerine Gold (Luminous golden orange + cream + ink)
      createKoi(
        width * 0.72,
        height * 0.62,
        0.95,
        "#F9DF8B",
        "#D89F38",
        "rgba(255, 220, 130, 0.8)",
        [
          { seg: 2, sideOffset: -0.1, rx: 16, ry: 12, color: "#EC7A1C" },
          { seg: 7, sideOffset: 0.15, rx: 24, ry: 13, color: "#E55A16" },
          { seg: 12, sideOffset: -0.15, rx: 15, ry: 9, color: "#EE8C20" },
          { seg: 6, sideOffset: -0.5, rx: 6, ry: 5, color: "#1D1B18" },
        ],
        96,
        -52,
        0.82
      ),
      // 3. Smaller Kohaku Accent (Ivory + soft coral crimson)
      createKoi(
        width * 0.45,
        height * 0.78,
        0.74,
        "#F6F2EA",
        "#D9CEBD",
        "rgba(255, 232, 214, 0.75)",
        [
          { seg: 2, sideOffset: 0.15, rx: 15, ry: 11, color: "#D93E36" },
          { seg: 8, sideOffset: -0.2, rx: 21, ry: 12, color: "#E6523E" },
          { seg: 13, sideOffset: 0.0, rx: 11, ry: 8, color: "#C8342E" },
        ],
        -78,
        66,
        0.72
      ),
    ];

    const ripples: Ripple[] = [];
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let pointerActive = false;
    let dartTarget: { x: number; y: number; until: number } | null = null;
    let time = 0;

    const addRipple = (x: number, y: number, maxR = 135) => {
      ripples.push({ x, y, r: 8, maxR, alpha: 0.48 });
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onClick = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      addRipple(x, y, 165);
      window.setTimeout(() => addRipple(x, y, 125), 140);
      dartTarget = { x, y, until: performance.now() + 2600 };
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("click", onClick);

    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      time += 0.016;
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);

      // Draw water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 1.65;
        rp.alpha *= 0.968;
        if (rp.r >= rp.maxR || rp.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(218, 186, 124, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw koi
      fishes.forEach((koi, idx) => {
        const head = koi.spine[0];
        let tx: number;
        let ty: number;
        let desiredSpeed = koi.baseSpeed;

        if (dartTarget && now < dartTarget.until) {
          tx = dartTarget.x + koi.offsetX * 0.45;
          ty = dartTarget.y + koi.offsetY * 0.45;
          desiredSpeed = koi.baseSpeed * 2.15;
        } else if (pointerActive) {
          tx = pointerX + koi.offsetX;
          ty = pointerY + koi.offsetY;
          const d = Math.hypot(tx - head.x, ty - head.y);
          desiredSpeed = d > 180 ? koi.baseSpeed * 1.55 : koi.baseSpeed;
        } else {
          tx = width * (0.5 + Math.sin(time * (0.21 + idx * 0.06) + idx * 2.1) * 0.36);
          ty = height * (0.5 + Math.sin(time * (0.14 + idx * 0.05) + idx * 1.5) * 0.33);
        }

        const desiredAng = Math.atan2(ty - head.y, tx - head.x);
        let diff = desiredAng - koi.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        koi.angle += diff * 0.036;
        koi.speed += (desiredSpeed - koi.speed) * 0.055;

        const sway = Math.sin(time * 4.4 + koi.phase) * 0.032;
        head.x += Math.cos(koi.angle + sway) * koi.speed;
        head.y += Math.sin(koi.angle + sway) * koi.speed;

        for (let i = 1; i < SEGMENTS; i++) {
          const prev = koi.spine[i - 1];
          const curr = koi.spine[i];
          const ang = Math.atan2(curr.y - prev.y, curr.x - prev.x);
          curr.x = prev.x + Math.cos(ang) * koi.segLen;
          curr.y = prev.y + Math.sin(ang) * koi.segLen;
        }

        if (Math.random() < 0.009) {
          addRipple(head.x, head.y, 46 * koi.bodyScale);
        }

        drawKoi(ctx, koi, time);
      });
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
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
