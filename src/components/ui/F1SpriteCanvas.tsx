import { useEffect, useRef, type RefObject } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface TrailPoint {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  life: number;
}

interface SpriteCar {
  imgKey: "red" | "papaya";
  x: number;
  y: number;
  angle: number;
  baseAngle: number;
  baseSpeed: number;
  speed: number;
  boost: number;
  width: number;
  goingRight: boolean;
  laneYFrac: number;
  curveAmp: number;
  curveFreq: number;
  phase: number;
  accentHex: string;
  trail: TrailPoint[];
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

    const carW = isMobile ? 96 : 156;
    const cars: SpriteCar[] = [
      {
        imgKey: "red",
        x: width * 0.22,
        y: height * 0.27,
        angle: -0.16,
        baseAngle: -0.16,
        baseSpeed: isMobile ? 2.6 : 3.6,
        speed: isMobile ? 2.6 : 3.6,
        boost: 0,
        width: carW,
        goingRight: true,
        laneYFrac: 0.26,
        curveAmp: 0.085,
        curveFreq: 0.0018,
        phase: 0.4,
        accentHex: "255, 110, 90",
        trail: [],
      },
      {
        imgKey: "papaya",
        x: width * 0.78,
        y: height * 0.56,
        angle: Math.PI + 0.14,
        baseAngle: Math.PI + 0.14,
        baseSpeed: isMobile ? 2.8 : 3.9,
        speed: isMobile ? 2.8 : 3.9,
        boost: 0,
        width: carW,
        goingRight: false,
        laneYFrac: 0.55,
        curveAmp: 0.075,
        curveFreq: 0.0016,
        phase: 2.1,
        accentHex: "255, 178, 86",
        trail: [],
      },
      {
        imgKey: "red",
        x: width * 0.12,
        y: height * 0.81,
        angle: -0.12,
        baseAngle: -0.12,
        baseSpeed: isMobile ? 2.4 : 3.2,
        speed: isMobile ? 2.4 : 3.2,
        boost: 0,
        width: carW * 0.92,
        goingRight: true,
        laneYFrac: 0.82,
        curveAmp: 0.065,
        curveFreq: 0.0015,
        phase: 4.3,
        accentHex: "255, 110, 90",
        trail: [],
      },
    ];

    const sparks: Spark[] = [];

    let pointerX = -9999;
    let pointerY = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerDown = () => {
      for (const c of cars) {
        c.boost = Math.max(c.boost, 1.45);
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let inView = true;

    const animate = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      ctx.clearRect(0, 0, width, height);

      for (const c of cars) {
        const dx = c.x - pointerX;
        const dy = c.y - pointerY;
        if (Math.hypot(dx, dy) < 180) {
          c.boost = Math.min(2.0, c.boost + 0.15);
        }

        c.boost *= 0.962;
        c.speed = c.baseSpeed + c.boost * 3.4;

        // Smooth racing-line steering arc
        const steer = Math.sin(now * c.curveFreq + c.phase) * c.curveAmp;
        c.angle = c.baseAngle + steer;
        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;

        const carH = c.width * (155 / 420);
        const cos = Math.cos(c.angle);
        const sin = Math.sin(c.angle);

        // Twin rear-wing endplate positions for authentic aero vortex trails
        const rearDist = c.width * 0.48;
        const wingHalf = carH * 0.34;
        const lx = c.x - cos * rearDist - sin * wingHalf;
        const ly = c.y - sin * rearDist + cos * wingHalf;
        const rx = c.x - cos * rearDist + sin * wingHalf;
        const ry = c.y - sin * rearDist - cos * wingHalf;

        c.trail.push({ lx, ly, rx, ry, life: 1 });
        for (let i = c.trail.length - 1; i >= 0; i--) {
          c.trail[i].life -= c.boost > 0.25 ? 0.032 : 0.042;
          if (c.trail[i].life <= 0) c.trail.splice(i, 1);
        }

        // Titanium skid-block sparks spitting off the diffuser at high speed / boost
        const sparkChance = c.boost > 0.15 ? 0.65 : 0.18;
        if (Math.random() < sparkChance && sparks.length < (isMobile ? 40 : 90)) {
          const sx = c.x - cos * (c.width * 0.44);
          const sy = c.y - sin * (c.width * 0.44);
          const spread = (Math.random() - 0.5) * 0.48;
          const backAng = c.angle + Math.PI + spread;
          const sp = 1.6 + Math.random() * (2.6 + c.boost * 2.2);
          sparks.push({
            x: sx + (Math.random() - 0.5) * 5,
            y: sy + (Math.random() - 0.5) * 5,
            vx: Math.cos(backAng) * sp,
            vy: Math.sin(backAng) * sp,
            life: 1,
            maxLife: 1,
            size: 0.9 + Math.random() * 1.4,
          });
        }

        // Respawn smoothly outside the opposite viewport edge
        const pad = 220;
        if (c.x > width + pad || c.x < -pad || c.y > height + pad || c.y < -pad) {
          c.x = c.goingRight ? -150 : width + 150;
          c.y = Math.max(
            100,
            Math.min(height - 100, height * c.laneYFrac + (Math.random() - 0.5) * 180)
          );
          c.trail = [];
        }

        // 1) Twin delicate rear-wing aerodynamic vortex vapor ribbons
        if (c.trail.length > 2) {
          ctx.save();
          ctx.lineCap = "round";
          for (let i = 1; i < c.trail.length; i++) {
            const p0 = c.trail[i - 1];
            const p1 = c.trail[i];
            const a = p1.life * (0.14 + c.boost * 0.14);
            ctx.strokeStyle = `rgba(240, 240, 245, ${a.toFixed(3)})`;
            ctx.lineWidth = (0.7 + p1.life * 1.4);

            ctx.beginPath();
            ctx.moveTo(p0.lx, p0.ly);
            ctx.lineTo(p1.lx, p1.ly);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p0.rx, p0.ry);
            ctx.lineTo(p1.rx, p1.ry);
            ctx.stroke();

            // Subtle warm diffuser exhaust haze between the vortices
            if (p1.life > 0.35) {
              ctx.strokeStyle = `rgba(${c.accentHex}, ${(p1.life * (0.06 + c.boost * 0.10)).toFixed(3)})`;
              ctx.lineWidth = 4 + p1.life * 8;
              ctx.beginPath();
              ctx.moveTo((p0.lx + p0.rx) * 0.5, (p0.ly + p0.ry) * 0.5);
              ctx.lineTo((p1.lx + p1.rx) * 0.5, (p1.ly + p1.ry) * 0.5);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 2) Draw grounded shadow + photorealistic F1 sprite + pulsing FIA rear rain light
        if (loaded[c.imgKey]) {
          // Grounded soft contact shadow
          ctx.save();
          ctx.translate(c.x + 6, c.y + 9);
          ctx.rotate(c.angle);
          const sh = ctx.createRadialGradient(0, 0, carH * 0.1, 0, 0, c.width * 0.52);
          sh.addColorStop(0, "rgba(0,0,0,0.68)");
          sh.addColorStop(0.65, "rgba(0,0,0,0.28)");
          sh.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sh;
          ctx.scale(1, 0.44);
          ctx.beginPath();
          ctx.arc(0, 0, c.width * 0.52, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Car sprite itself
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.angle);
          ctx.globalAlpha = 0.96;
          ctx.drawImage(imgs[c.imgKey], -c.width / 2, -carH / 2, c.width, carH);

          // Authentic pulsing FIA rear rain light (blinks faster under boost)
          const pulse = Math.sin(now * (c.boost > 0.2 ? 0.028 : 0.014) + c.phase) > -0.2;
          if (pulse || c.boost > 0.15) {
            const rlX = -c.width * 0.49;
            const rlR = c.boost > 0.2 ? 15 : 9;
            const rl = ctx.createRadialGradient(rlX, 0, 0.5, rlX, 0, rlR);
            rl.addColorStop(0, "rgba(255, 240, 210, 0.95)");
            rl.addColorStop(0.35, "rgba(255, 38, 38, 0.78)");
            rl.addColorStop(1, "rgba(255, 0, 0, 0)");
            ctx.fillStyle = rl;
            ctx.beginPath();
            ctx.arc(rlX, 0, rlR, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 3) Render flying titanium skid-block sparks
      if (sparks.length > 0) {
        ctx.save();
        ctx.lineCap = "round";
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          const px = s.x;
          const py = s.y;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.94;
          s.vy *= 0.94;
          s.life -= 0.048;
          if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(255, ${Math.floor(190 + s.life * 55)}, ${Math.floor(100 + s.life * 120)}, ${(s.life * 0.92).toFixed(3)})`;
          ctx.lineWidth = s.size;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }
        ctx.restore();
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
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
}
