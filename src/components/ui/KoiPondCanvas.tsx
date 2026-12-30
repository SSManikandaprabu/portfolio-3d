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

interface KoiFish {
  spine: SpinePoint[];
  angle: number;
  speed: number;
  baseSpeed: number;
  segLen: number;
  bodyScale: number;
  phase: number;
  color: string;
  accent: string;
  offsetX: number;
  offsetY: number;
}

const SEGMENTS = 16;

function createKoi(
  x: number,
  y: number,
  bodyScale: number,
  color: string,
  accent: string,
  offsetX: number,
  offsetY: number
): KoiFish {
  const segLen = 9.5 * bodyScale;
  const spine: SpinePoint[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    spine.push({ x: x - i * segLen, y });
  }
  return {
    spine,
    angle: Math.random() * Math.PI * 2,
    speed: 1.05 * bodyScale,
    baseSpeed: 1.05 * bodyScale,
    segLen,
    bodyScale,
    phase: Math.random() * Math.PI * 2,
    color,
    accent,
    offsetX,
    offsetY,
  };
}

function drawKoi(ctx: CanvasRenderingContext2D, koi: KoiFish, time: number) {
  const s = koi.spine;
  const head = s[0];
  const headAngle = Math.atan2(head.y - s[1].y, head.x - s[1].x);
  const wAt = (i: number) => {
    const t = i / (SEGMENTS - 1);
    return Math.sin(Math.pow(t, 0.58) * Math.PI) * 15 * koi.bodyScale + 1.5;
  };

  // Soft underwater shadow
  ctx.save();
  ctx.translate(10, 14);
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  for (let i = 0; i < SEGMENTS; i++) {
    const p = s[i];
    const next = s[Math.min(i + 1, SEGMENTS - 1)];
    const prev = s[Math.max(i - 1, 0)];
    const ang = Math.atan2(prev.y - next.y, prev.x - next.x) + Math.PI / 2;
    const w = wAt(i);
    if (i === 0) ctx.moveTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
    else ctx.lineTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
  }
  for (let i = SEGMENTS - 1; i >= 0; i--) {
    const p = s[i];
    const next = s[Math.min(i + 1, SEGMENTS - 1)];
    const prev = s[Math.max(i - 1, 0)];
    const ang = Math.atan2(prev.y - next.y, prev.x - next.x) - Math.PI / 2;
    const w = wAt(i);
    ctx.lineTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Pectoral fins
  const finAnchor = s[3];
  const finAngle = Math.atan2(s[2].y - s[4].y, s[2].x - s[4].x);
  const finWave = Math.sin(time * 3.8 + koi.phase) * 0.2;
  ctx.save();
  ctx.fillStyle = koi.accent;
  ctx.globalAlpha = 0.26;
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(finAnchor.x, finAnchor.y);
    ctx.rotate(finAngle + side * (1.15 + finWave * 0.45));
    ctx.beginPath();
    ctx.ellipse(0, side * 14 * koi.bodyScale, 15 * koi.bodyScale, 6.5 * koi.bodyScale, side * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Tail fin (caudal)
  const tail = s[SEGMENTS - 1];
  const preTail = s[SEGMENTS - 3];
  const tailAng = Math.atan2(tail.y - preTail.y, tail.x - preTail.x);
  const wag = Math.sin(time * 6.5 + koi.phase) * 0.26;
  ctx.save();
  ctx.translate(tail.x, tail.y);
  ctx.rotate(tailAng + wag);
  ctx.fillStyle = koi.accent;
  ctx.globalAlpha = 0.34;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(18 * koi.bodyScale, -16 * koi.bodyScale, 32 * koi.bodyScale, -12 * koi.bodyScale);
  ctx.quadraticCurveTo(20 * koi.bodyScale, 0, 32 * koi.bodyScale, 12 * koi.bodyScale);
  ctx.quadraticCurveTo(18 * koi.bodyScale, 16 * koi.bodyScale, 0, 0);
  ctx.fill();
  ctx.restore();

  // Koi body ribbon
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < SEGMENTS; i++) {
    const p = s[i];
    const next = s[Math.min(i + 1, SEGMENTS - 1)];
    const prev = s[Math.max(i - 1, 0)];
    const ang = Math.atan2(prev.y - next.y, prev.x - next.x) + Math.PI / 2;
    const w = wAt(i);
    if (i === 0) ctx.moveTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
    else ctx.lineTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
  }
  for (let i = SEGMENTS - 1; i >= 0; i--) {
    const p = s[i];
    const next = s[Math.min(i + 1, SEGMENTS - 1)];
    const prev = s[Math.max(i - 1, 0)];
    const ang = Math.atan2(prev.y - next.y, prev.x - next.x) - Math.PI / 2;
    const w = wAt(i);
    ctx.lineTo(p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
  grad.addColorStop(0, koi.color);
  grad.addColorStop(0.55, koi.accent);
  grad.addColorStop(1, "rgba(198, 164, 106, 0.16)");
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle dorsal shimmer line
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = "#F3F0E9";
  ctx.lineWidth = 1.6 * koi.bodyScale;
  ctx.beginPath();
  for (let i = 1; i < SEGMENTS - 4; i++) {
    if (i === 1) ctx.moveTo(s[i].x, s[i].y);
    else ctx.lineTo(s[i].x, s[i].y);
  }
  ctx.stroke();

  // Tiny head glint
  ctx.globalAlpha = 0.65;
  ctx.fillStyle = "#F3F0E9";
  ctx.beginPath();
  ctx.arc(
    head.x + Math.cos(headAngle + 0.55) * 6.5 * koi.bodyScale,
    head.y + Math.sin(headAngle + 0.55) * 6.5 * koi.bodyScale,
    1.5 * koi.bodyScale,
    0,
    Math.PI * 2
  );
  ctx.arc(
    head.x + Math.cos(headAngle - 0.55) * 6.5 * koi.bodyScale,
    head.y + Math.sin(headAngle - 0.55) * 6.5 * koi.bodyScale,
    1.5 * koi.bodyScale,
    0,
    Math.PI * 2
  );
  ctx.fill();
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

    const fishes: KoiFish[] = [
      createKoi(width * 0.25, height * 0.35, 1.08, "#F2D28B", "#C6A46A", 0, 0),
      createKoi(width * 0.72, height * 0.62, 0.78, "#F3F0E9", "#B99A63", 85, -45),
    ];

    const ripples: Ripple[] = [];
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let pointerActive = false;
    let dartTarget: { x: number; y: number; until: number } | null = null;
    let time = 0;

    const addRipple = (x: number, y: number, maxR = 135) => {
      ripples.push({ x, y, r: 8, maxR, alpha: 0.45 });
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
        ctx.strokeStyle = `rgba(198, 164, 106, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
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
          desiredSpeed = koi.baseSpeed * 2.1;
        } else if (pointerActive) {
          tx = pointerX + koi.offsetX;
          ty = pointerY + koi.offsetY;
          const d = Math.hypot(tx - head.x, ty - head.y);
          desiredSpeed = d > 180 ? koi.baseSpeed * 1.55 : koi.baseSpeed;
        } else {
          // Graceful lazy figure-8 drift
          tx = width * (0.5 + Math.sin(time * (0.22 + idx * 0.07) + idx * 2.1) * 0.34);
          ty = height * (0.5 + Math.sin(time * (0.14 + idx * 0.05) + idx * 1.4) * 0.32);
        }

        const desiredAng = Math.atan2(ty - head.y, tx - head.x);
        let diff = desiredAng - koi.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        koi.angle += diff * 0.035;
        koi.speed += (desiredSpeed - koi.speed) * 0.05;

        // Subtle swim undulation
        const sway = Math.sin(time * 4.2 + koi.phase) * 0.028;
        head.x += Math.cos(koi.angle + sway) * koi.speed;
        head.y += Math.sin(koi.angle + sway) * koi.speed;

        // Follow-the-leader articulated spine
        for (let i = 1; i < SEGMENTS; i++) {
          const prev = koi.spine[i - 1];
          const curr = koi.spine[i];
          const ang = Math.atan2(curr.y - prev.y, curr.x - prev.x);
          curr.x = prev.x + Math.cos(ang) * koi.segLen;
          curr.y = prev.y + Math.sin(ang) * koi.segLen;
        }

        // Occasional gentle wake ripple
        if (Math.random() < 0.008) {
          addRipple(head.x, head.y, 48 * koi.bodyScale);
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
