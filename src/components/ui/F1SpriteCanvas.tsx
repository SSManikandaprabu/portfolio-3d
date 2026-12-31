import { useEffect, useRef, type RefObject } from "react";

interface SpriteCar {
  imgKey: "red" | "papaya";
  x: number;
  y: number;
  angle: number;
  baseSpeed: number;
  speed: number;
  boost: number;
  width: number;
  goingRight: boolean;
  laneYFrac: number;
  trailColor: string;
  coreColor: string;
  trail: { x: number; y: number }[];
}

export function F1SpriteCanvas({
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

    const isMobile = window.innerWidth < 768;

    const imgs: Record<"red" | "papaya", HTMLImageElement> = {
      red: new Image(),
      papaya: new Image(),
    };
    const loaded: Record<"red" | "papaya", boolean> = { red: false, papaya: false };
    imgs.red.onload = () => { loaded.red = true; };
    imgs.papaya.onload = () => { loaded.papaya = true; };
    imgs.red.src = "./sprites/f1-red.png";
    imgs.papaya.src = "./sprites/f1-papaya.png";

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 1800;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const carW = isMobile ? 86 : 132;
    const cars: SpriteCar[] = [
      {
        imgKey: "red",
        x: width * 0.2,
        y: height * 0.28,
        angle: -0.18,
        baseSpeed: isMobile ? 2.4 : 3.2,
        speed: isMobile ? 2.4 : 3.2,
        boost: 0,
        width: carW,
        goingRight: true,
        laneYFrac: 0.26,
        trailColor: "rgba(232, 0, 45, 1)",
        coreColor: "rgba(255, 214, 122, 1)",
        trail: [],
      },
      {
        imgKey: "papaya",
        x: width * 0.8,
        y: height * 0.56,
        angle: Math.PI + 0.16,
        baseSpeed: isMobile ? 2.6 : 3.5,
        speed: isMobile ? 2.6 : 3.5,
        boost: 0,
        width: carW,
        goingRight: false,
        laneYFrac: 0.56,
        trailColor: "rgba(255, 128, 0, 1)",
        coreColor: "rgba(255, 232, 165, 1)",
        trail: [],
      },
      {
        imgKey: "red",
        x: width * 0.1,
        y: height * 0.82,
        angle: -0.14,
        baseSpeed: isMobile ? 2.2 : 2.9,
        speed: isMobile ? 2.2 : 2.9,
        boost: 0,
        width: carW * 0.92,
        goingRight: true,
        laneYFrac: 0.82,
        trailColor: "rgba(232, 0, 45, 1)",
        coreColor: "rgba(255, 214, 122, 1)",
        trail: [],
      },
    ];

    let pointerX = -9999;
    let pointerY = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerDown = () => {
      for (const c of cars) {
        c.boost = Math.max(c.boost, 1.35);
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let inView = true;

    const animate = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      ctx.clearRect(0, 0, width, height);

      for (const c of cars) {
        const dx = c.x - pointerX;
        const dy = c.y - pointerY;
        if (Math.hypot(dx, dy) < 170) {
          c.boost = Math.min(1.9, c.boost + 0.14);
        }

        c.boost *= 0.96;
        c.speed = c.baseSpeed + c.boost * 3.1;
        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;

        const carH = c.width * (155 / 420);
        const tailX = c.x - Math.cos(c.angle) * (c.width * 0.46);
        const tailY = c.y - Math.sin(c.angle) * (c.width * 0.46);
        c.trail.push({ x: tailX, y: tailY });
        const maxLen = c.boost > 0.25 ? 26 : 18;
        if (c.trail.length > maxLen) c.trail.shift();

        // Respawn smoothly outside the opposite edge
        const pad = 200;
        if (c.x > width + pad || c.x < -pad || c.y > height + pad || c.y < -pad) {
          c.x = c.goingRight ? -130 : width + 130;
          c.y = Math.max(
            90,
            Math.min(height - 90, height * c.laneYFrac + (Math.random() - 0.5) * 200)
          );
          c.trail = [];
        }

        // Draw luminous exhaust / speed trail
        if (c.trail.length > 2) {
          ctx.save();
          ctx.lineCap = "round";
          for (let i = 1; i < c.trail.length; i++) {
            const p0 = c.trail[i - 1];
            const p1 = c.trail[i];
            const frac = i / c.trail.length;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = c.trailColor;
            ctx.globalAlpha = frac * (0.24 + c.boost * 0.16);
            ctx.lineWidth = 2 + frac * 11;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = c.coreColor;
            ctx.globalAlpha = frac * (0.14 + c.boost * 0.24);
            ctx.lineWidth = 0.8 + frac * 2.4;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw crisp photorealistic top-down F1 sprite
        if (loaded[c.imgKey]) {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.angle);
          ctx.globalAlpha = 0.92;
          // Soft rear DRS glow halo on boost
          if (c.boost > 0.12) {
            const rGlow = ctx.createRadialGradient(-c.width * 0.48, 0, 1, -c.width * 0.48, 0, 22);
            rGlow.addColorStop(0, "rgba(255, 224, 138, 0.85)");
            rGlow.addColorStop(1, "rgba(255, 128, 0, 0)");
            ctx.fillStyle = rGlow;
            ctx.beginPath();
            ctx.arc(-c.width * 0.48, 0, 22, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.drawImage(imgs[c.imgKey], -c.width / 2, -carH / 2, c.width, carH);
          ctx.restore();
        }
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !rafId) {
          rafId = window.requestAnimationFrame(animate);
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
      section.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reducedMotion, sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-90"
    />
  );
}
