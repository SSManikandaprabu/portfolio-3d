import { useEffect, useRef, type RefObject } from "react";

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface SpriteKoi {
  imgSrc: string;
  img: HTMLImageElement;
  shadow: HTMLCanvasElement | null;
  ready: boolean;
  x: number;
  y: number;
  angle: number;
  speed: number;
  baseSpeed: number;
  drawHeight: number;
  phase: number;
  opacity: number;
  offsetX: number;
  offsetY: number;
  freqOffset: number;
}

const SLICES = 28;

function drawUndulatingSprite(
  ctx: CanvasRenderingContext2D,
  koi: SpriteKoi,
  time: number
) {
  if (!koi.ready || !koi.img.naturalWidth || !koi.img.naturalHeight) return;

  const iw = koi.img.naturalWidth;
  const ih = koi.img.naturalHeight;
  const dh = koi.drawHeight;
  const dw = dh * (iw / ih);
  const speedBoost = Math.min(2.2, koi.speed / Math.max(0.1, koi.baseSpeed));
  const waveTime = time * (4.2 + speedBoost * 2.1) + koi.phase;

  // Sprite head is at top (y=0 -> -dh/2), tail is at bottom (y=ih -> +dh/2)
  // Rotate +Math.PI/2 so heading angle=0 (right) points head right.
  const rot = koi.angle + Math.PI / 2;

  // Soft underwater shadow pass (pre-blurred offscreen once — zero per-frame ctx.filter!)
  const shSlice = ih / SLICES;
  const dhSlice = dh / SLICES;
  if (koi.shadow) {
    ctx.save();
    ctx.translate(koi.x + 12, koi.y + 16);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.24 * koi.opacity;
    for (let i = 0; i < SLICES; i++) {
      const t = i / (SLICES - 1);
      const amp = Math.pow(t, 1.85) * (9 + speedBoost * 3.5);
      const sway = Math.sin(waveTime - t * 4.4) * amp;
      ctx.drawImage(
        koi.shadow,
        0,
        i * shSlice,
        iw,
        shSlice + 0.6,
        -dw / 2 + sway,
        -dh / 2 + i * dhSlice,
        dw,
        dhSlice + 0.8
      );
    }
    ctx.restore();
  }

  // Photorealistic koi body pass with smooth sinusoidal tail swim
  ctx.save();
  ctx.translate(koi.x, koi.y);
  ctx.rotate(rot);
  ctx.globalAlpha = koi.opacity;
  for (let i = 0; i < SLICES; i++) {
    const t = i / (SLICES - 1);
    const amp = Math.pow(t, 1.85) * (10 + speedBoost * 4);
    const sway = Math.sin(waveTime - t * 4.4) * amp;
    ctx.drawImage(
      koi.img,
      0,
      i * shSlice,
      iw,
      shSlice + 0.6,
      -dw / 2 + sway,
      -dh / 2 + i * dhSlice,
      dw,
      dhSlice + 0.8
    );
  }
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

    const makeKoi = (
      imgSrc: string,
      x: number,
      y: number,
      drawHeight: number,
      baseSpeed: number,
      opacity: number,
      offsetX: number,
      offsetY: number,
      freqOffset: number
    ): SpriteKoi => {
      const img = new Image();
      const koi: SpriteKoi = {
        imgSrc,
        img,
        shadow: null,
        ready: false,
        x,
        y,
        angle: Math.random() * Math.PI * 2,
        speed: baseSpeed,
        baseSpeed,
        drawHeight,
        phase: Math.random() * Math.PI * 2,
        opacity,
        offsetX,
        offsetY,
        freqOffset,
      };
      img.onload = () => {
        // Pre-render dark silhouette shadow once offscreen
        const off = document.createElement("canvas");
        off.width = img.naturalWidth;
        off.height = img.naturalHeight;
        const octx = off.getContext("2d");
        if (octx) {
          octx.drawImage(img, 0, 0);
          octx.globalCompositeOperation = "source-in";
          octx.fillStyle = "#000000";
          octx.fillRect(0, 0, off.width, off.height);
          koi.shadow = off;
        }
        koi.ready = true;
      };
      img.src = imgSrc;
      return koi;
    };

    const fishes: SpriteKoi[] = [
      makeKoi("./sprites/koi-sanke.png", width * 0.24, height * 0.34, 210, 1.05, 0.88, 0, 0, 0),
      makeKoi("./sprites/koi-gold.png", width * 0.72, height * 0.62, 185, 0.96, 0.86, 110, -55, 1.9),
      makeKoi("./sprites/koi-sanke.png", width * 0.48, height * 0.78, 138, 0.84, 0.66, -95, 70, 3.6),
    ];

    const ripples: Ripple[] = [];
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let pointerActive = false;
    let dartTarget: { x: number; y: number; until: number } | null = null;
    let time = 0;

    const addRipple = (x: number, y: number, maxR = 135) => {
      ripples.push({ x, y, r: 8, maxR, alpha: 0.46 });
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
      addRipple(x, y, 170);
      window.setTimeout(() => addRipple(x, y, 128), 150);
      dartTarget = { x, y, until: performance.now() + 2600 };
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
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);

      // Subtle concentric golden water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 1.6;
        rp.alpha *= 0.968;
        if (rp.r >= rp.maxR || rp.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(218, 186, 124, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      fishes.forEach((koi, idx) => {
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
          const d = Math.hypot(tx - koi.x, ty - koi.y);
          desiredSpeed = d > 190 ? koi.baseSpeed * 1.55 : koi.baseSpeed;
        } else {
          tx = width * (0.5 + Math.sin(time * (0.20 + idx * 0.05) + koi.freqOffset) * 0.36);
          ty = height * (0.5 + Math.sin(time * (0.14 + idx * 0.04) + koi.freqOffset * 0.8) * 0.34);
        }

        const dxT = tx - koi.x;
        const dyT = ty - koi.y;
        const distT = Math.hypot(dxT, dyT);

        // Only turn toward target when far enough away — prevents spinning in place under cursor/finger
        if (distT > 95) {
          const desiredAng = Math.atan2(dyT, dxT);
          let diff = desiredAng - koi.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          koi.angle += Math.max(-0.06, Math.min(0.06, diff * 0.035));
        }

        koi.speed += (desiredSpeed - koi.speed) * 0.05;

        koi.x += Math.cos(koi.angle) * koi.speed;
        koi.y += Math.sin(koi.angle) * koi.speed;

        if (Math.random() < 0.008) {
          addRipple(koi.x + Math.cos(koi.angle) * (koi.drawHeight * 0.38), koi.y + Math.sin(koi.angle) * (koi.drawHeight * 0.38), 52);
        }

        drawUndulatingSprite(ctx, koi, time);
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
