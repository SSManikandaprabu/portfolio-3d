import { useEffect, useRef, type RefObject } from "react";

interface Car {
  x: number;
  y: number;
  angle: number;
  speed: number;
  baseSpeed: number;
  boost: number;
  scale: number;
  body: string;
  accent: string;
  helmet: string;
  tire: string;
  trail: { x: number; y: number }[];
  laneOffset: number;
}

const LIVERIES = [
  // Scuderia Crimson
  { body: "#E8002D", accent: "#FFF200", helmet: "#F8F8F8", tire: "#FF3B30" },
  // Papaya Orange
  { body: "#FF8000", accent: "#0090FF", helmet: "#FFE600", tire: "#FFD60A" },
  // Silver / Petronas Teal
  { body: "#C9D1D9", accent: "#00D2BE", helmet: "#00F5D4", tire: "#00D2BE" },
  // Midnight Blue / Gold
  { body: "#2652A3", accent: "#FFC906", helmet: "#E8002D", tire: "#FFC906" },
];

export function F1RacingCanvas({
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

    const makeCar = (i: number, spread = false): Car => {
      const livery = LIVERIES[i % LIVERIES.length];
      // Alternating diagonal crossing paths across the entire section
      const goingRight = i % 2 === 0;
      const baseAngle = goingRight
        ? -0.22 - (i % 3) * 0.08 // sweeping up-right
        : Math.PI + 0.22 + (i % 3) * 0.07; // sweeping down-left
      const bandY = ((i + 0.5) / LIVERIES.length) * height;
      const startX = spread
        ? Math.random() * width
        : goingRight
          ? -90 - i * 160
          : width + 90 + i * 160;
      const baseSpeed = (isMobile ? 2.1 : 3.0) + (i % 3) * 0.65;

      return {
        x: startX,
        y: bandY,
        angle: baseAngle,
        speed: baseSpeed,
        baseSpeed,
        boost: 0,
        scale: isMobile ? 0.85 : 1.05,
        ...livery,
        trail: [],
        laneOffset: bandY,
      };
    };

    const cars: Car[] = LIVERIES.map((_, i) => makeCar(i, true));

    let pointerX = -9999;
    let pointerY = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerDown = () => {
      // Subtle DRS surge on tap/click
      for (const c of cars) {
        c.boost = Math.max(c.boost, 1.4);
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerdown", onPointerDown, { passive: true });

    const drawCar = (car: Car) => {
      // Long glowing speed trail
      if (car.trail.length > 2) {
        for (let i = 1; i < car.trail.length; i++) {
          const p0 = car.trail[i - 1];
          const p1 = car.trail[i];
          const frac = i / car.trail.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = car.body;
          ctx.globalAlpha = frac * (0.28 + car.boost * 0.16);
          ctx.lineWidth = (1.5 + frac * 5.2) * car.scale;
          ctx.lineCap = "round";
          ctx.stroke();

          // Hot center core line
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = car.accent;
          ctx.globalAlpha = frac * (0.16 + car.boost * 0.2);
          ctx.lineWidth = (0.6 + frac * 1.4) * car.scale;
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);
      ctx.scale(car.scale, car.scale);
      ctx.globalAlpha = 0.88;

      // Soft ambient neon underglow
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      glow.addColorStop(0, car.body);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = 0.22 + car.boost * 0.15;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rear slick tires
      ctx.fillStyle = "#111216";
      ctx.fillRect(-16, -11.5, 9.5, 5.2);
      ctx.fillRect(-16, 6.3, 9.5, 5.2);
      // Colored tire rim accents
      ctx.fillStyle = car.tire;
      ctx.fillRect(-13.5, -11.2, 4.5, 1.0);
      ctx.fillRect(-13.5, 10.2, 4.5, 1.0);

      // Front slick tires
      ctx.fillStyle = "#111216";
      ctx.fillRect(7.5, -10.5, 8.2, 4.6);
      ctx.fillRect(7.5, 5.9, 8.2, 4.6);
      ctx.fillStyle = car.tire;
      ctx.fillRect(9.5, -10.2, 4.0, 0.9);
      ctx.fillRect(9.5, 9.3, 4.0, 0.9);

      // Rear wing
      ctx.fillStyle = "#1A1B20";
      ctx.fillRect(-20.5, -9.5, 5.2, 19);
      ctx.fillStyle = car.accent;
      ctx.fillRect(-20.5, -9.5, 1.6, 19);

      // Sculpted aerodynamic main chassis & sidepods
      ctx.fillStyle = car.body;
      ctx.beginPath();
      ctx.moveTo(22.5, 0); // nose tip
      ctx.lineTo(15, -3.2);
      ctx.lineTo(7, -3.8);
      ctx.lineTo(3, -8.2); // left sidepod inlet
      ctx.lineTo(-13, -7.2);
      ctx.lineTo(-17, -3.8);
      ctx.lineTo(-17, 3.8);
      ctx.lineTo(-13, 7.2);
      ctx.lineTo(3, 8.2); // right sidepod inlet
      ctx.lineTo(7, 3.8);
      ctx.lineTo(15, 3.2);
      ctx.closePath();
      ctx.fill();

      // Secondary livery stripe along nose & spine
      ctx.fillStyle = car.accent;
      ctx.beginPath();
      ctx.moveTo(21, 0);
      ctx.lineTo(11, -1.6);
      ctx.lineTo(-14, -1.2);
      ctx.lineTo(-14, 1.2);
      ctx.lineTo(11, 1.6);
      ctx.closePath();
      ctx.fill();

      // Front wing
      ctx.fillStyle = "#17181D";
      ctx.beginPath();
      ctx.moveTo(24.5, 0);
      ctx.lineTo(20.5, -10.8);
      ctx.lineTo(17.5, -10.5);
      ctx.lineTo(18.5, 0);
      ctx.lineTo(17.5, 10.5);
      ctx.lineTo(20.5, 10.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = car.accent;
      ctx.fillRect(19.5, -10.8, 1.5, 2.2);
      ctx.fillRect(19.5, 8.6, 1.5, 2.2);

      // Cockpit opening & halo
      ctx.fillStyle = "#08090B";
      ctx.beginPath();
      ctx.ellipse(-2.5, 0, 5.2, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Driver helmet
      ctx.fillStyle = car.helmet;
      ctx.beginPath();
      ctx.arc(-1.8, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Subtle glowing rear rain light
      ctx.fillStyle = car.boost > 0.2 ? "#FFE08A" : "#FF2A2A";
      ctx.beginPath();
      ctx.arc(-18.2, 0, car.boost > 0.2 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    let rafId = 0;
    let inView = true;

    const animate = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < cars.length; i++) {
        const c = cars[i];
        const dx = c.x - pointerX;
        const dy = c.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 150) {
          c.boost = Math.min(2.0, c.boost + 0.14);
        }

        c.boost *= 0.96;
        c.speed = c.baseSpeed + c.boost * 2.8;

        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;

        c.trail.push({ x: c.x - Math.cos(c.angle) * 18 * c.scale, y: c.y - Math.sin(c.angle) * 18 * c.scale });
        const maxTrail = c.boost > 0.25 ? 28 : 20;
        if (c.trail.length > maxTrail) {
          c.trail.shift();
        }

        // Respawn smoothly when exiting viewport horizontally or vertically
        const pad = 160;
        if (c.x > width + pad || c.x < -pad || c.y > height + pad || c.y < -pad) {
          const goingRight = i % 2 === 0;
          c.x = goingRight ? -90 : width + 90;
          c.y = Math.max(80, Math.min(height - 80, c.laneOffset + (Math.random() - 0.5) * 180));
          c.trail = [];
        }

        drawCar(c);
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
