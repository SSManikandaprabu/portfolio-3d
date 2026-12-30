import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

interface SilkThread {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sag: number;
  alpha: number;
  phase: number;
}

const COLLECTIBLES = [
  {
    id: "mavora",
    projectId: "mavora",
    label: "MAVORA",
    img: "./sprites/obj-mavora.png",
    pos: "top-3 left-2 sm:left-4 -rotate-6",
  },
  {
    id: "srm",
    projectId: "srm-note-finder",
    label: "SRM NOTES",
    img: "./sprites/obj-srm.png",
    pos: "top-4 right-2 sm:right-4 rotate-6",
  },
  {
    id: "pdfly",
    projectId: "pdfly",
    label: "PDFly",
    img: "./sprites/obj-pdfly.png",
    pos: "bottom-9 left-2 sm:left-5 rotate-3",
  },
  {
    id: "careflow",
    projectId: "careflow",
    label: "CareFlow",
    img: "./sprites/obj-careflow.png",
    pos: "bottom-8 right-2 sm:right-5 -rotate-3",
  },
];

export function SpiderCabinetStage({
  reducedMotion,
  onSelectProject,
  stageRef,
}: {
  reducedMotion: boolean;
  onSelectProject?: (projectId: string) => void;
  stageRef?: RefObject<HTMLElement>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (stageRef?.current) {
      setPortalTarget(stageRef.current);
    }
  }, [stageRef]);

  const stateRef = useRef({
    mouseX: 240,
    mouseY: 220,
    prevMouseX: 240,
    prevMouseY: 220,
    flyAngle: 0,
    inside: false,
    spiderX: 240,
    spiderY: -40,
    angle: Math.PI / 2,
    pouncing: 0,
    stepPhase: 0,
    time: 0,
    threads: [] as SilkThread[],
    lastAnchorX: 240,
    lastAnchorY: 16,
  });

  useEffect(() => {
    const container = stageRef?.current ?? containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spiderImg = new Image();
    spiderImg.src = "./sprites/spider.png";

    const flyImg = new Image();
    flyImg.src = "./sprites/fly.png";

    let animId = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!stateRef.current.inside) {
        stateRef.current.mouseX = rect.width * 0.68;
        stateRef.current.mouseY = rect.height * 0.36;
        stateRef.current.spiderX = rect.width * 0.68;
        stateRef.current.spiderY = rect.height * 0.12;
        stateRef.current.lastAnchorX = rect.width * 0.68;
        stateRef.current.lastAnchorY = rect.height * 0.12;
      }
    };

    const onStageMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const s = stateRef.current;
      const dx = x - s.prevMouseX;
      const dy = y - s.prevMouseY;
      if (Math.hypot(dx, dy) > 1.5) {
        s.flyAngle = Math.atan2(dy, dx);
        s.prevMouseX = x;
        s.prevMouseY = y;
      }
      s.inside = true;
      s.mouseX = x;
      s.mouseY = y;
    };

    const onStageLeave = () => {
      stateRef.current.inside = false;
    };

    const onStageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button")) return;
      const rect = container.getBoundingClientRect();
      stateRef.current.mouseX = e.clientX - rect.left;
      stateRef.current.mouseY = e.clientY - rect.top;
      stateRef.current.pouncing = 1;
    };

    resize();
    window.addEventListener("resize", resize);
    container.addEventListener("pointermove", onStageMove, { passive: true });
    container.addEventListener("pointerleave", onStageLeave);
    container.addEventListener("click", onStageClick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        stateRef.current.threads = [];
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const tick = () => {
      const rect = container.getBoundingClientRect();
      const s = stateRef.current;
      s.time += 0.016;

      ctx.clearRect(0, 0, rect.width, rect.height);

      let moving = false;
      if (!reducedMotion) {
        const dx = s.mouseX - s.spiderX;
        const dy = s.mouseY - s.spiderY;
        const dist = Math.hypot(dx, dy);

        if (dist > 4) {
          moving = true;
          const speed = s.pouncing > 0 ? 0.16 : 0.045;
          s.spiderX += dx * speed;
          s.spiderY += dy * speed;
          s.angle = Math.atan2(dy, dx);
          s.stepPhase += Math.min(0.45, dist * 0.014);
        }

        if (s.pouncing > 0) {
          s.pouncing = Math.max(0, s.pouncing - 0.06);
        }
      } else {
        s.spiderX = rect.width * 0.72;
        s.spiderY = rect.height * 0.32;
      }

      // 1. Exquisite dew-kissed Orb-Weaver Spider Web anchored across top-right
      const hubX = rect.width * 0.80;
      const hubY = rect.height * 0.16;
      const maxR = Math.min(rect.width, rect.height) * 0.62;
      const spokes = 16;
      const rings = 9;
      const breeze = reducedMotion ? 0 : Math.sin(s.time * 0.9) * 3.5;

      // Subtle interactive ripple when spider/cursor passes close to hub
      const cursorHubDist = Math.hypot(s.mouseX - hubX, s.mouseY - hubY);
      const vibration = reducedMotion ? 0 : Math.max(0, 1 - cursorHubDist / (maxR * 1.1)) * Math.sin(s.time * 9) * 2.2;

      const spokeEnd = (i: number, radius: number) => {
        const a = (i / spokes) * Math.PI * 2 + 0.12;
        const wobble = Math.sin(s.time * 1.15 + i * 0.8) * (radius / maxR) * (breeze + vibration);
        return {
          x: hubX + Math.cos(a) * (radius + wobble),
          y: hubY + Math.sin(a) * (radius * 0.92 + wobble),
          a,
        };
      };

      // Radial anchor spokes
      for (let i = 0; i < spokes; i++) {
        const end = spokeEnd(i, maxR);
        const grad = ctx.createLinearGradient(hubX, hubY, end.x, end.y);
        grad.addColorStop(0, "rgba(218, 188, 128, 0.30)");
        grad.addColorStop(0.45, "rgba(243, 240, 233, 0.16)");
        grad.addColorStop(1, "rgba(243, 240, 233, 0.0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(hubX, hubY);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }

      // Concentric catenary-sagging capture spiral rings + glistening dew drops
      for (let r = 1; r <= rings; r++) {
        const frac = Math.pow(r / rings, 1.12);
        const rad = maxR * frac;
        const ringAlpha = Math.max(0.05, 0.24 - frac * 0.15);

        ctx.strokeStyle = `rgba(243, 240, 233, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        for (let i = 0; i < spokes; i++) {
          const p1 = spokeEnd(i, rad);
          const p2 = spokeEnd((i + 1) % spokes, rad);
          const mx = (p1.x + p2.x) * 0.5;
          const my = (p1.y + p2.y) * 0.5;
          // Pull midpoint gently inward toward hub for authentic catenary orb-web curve
          const cx = mx + (hubX - mx) * 0.085;
          const cy = my + (hubY - my) * 0.085 + 2.2 * frac;
          if (i === 0) ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(cx, cy, p2.x, p2.y);

          // Shimmering dew drop on select intersections
          if ((i + r) % 3 === 0 && frac > 0.2 && frac < 0.88) {
            const nearCursor = Math.hypot(p1.x - s.mouseX, p1.y - s.mouseY) < 150;
            const glint = nearCursor ? 0.85 : 0.34 + 0.14 * Math.sin(s.time * 2.4 + i + r);
            ctx.save();
            ctx.fillStyle = nearCursor
              ? `rgba(246, 214, 146, ${glint.toFixed(3)})`
              : `rgba(243, 240, 233, ${glint.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, nearCursor ? 1.85 : 1.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.stroke();
      }

      // 2. Single graceful silk dragline from web hub to spider's spinneret
      const dragGrad = ctx.createLinearGradient(hubX, hubY, s.spiderX, s.spiderY);
      dragGrad.addColorStop(0, "rgba(218, 188, 128, 0.28)");
      dragGrad.addColorStop(1, "rgba(243, 240, 233, 0.20)");
      ctx.strokeStyle = dragGrad;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(hubX, hubY);
      ctx.quadraticCurveTo(
        (hubX + s.spiderX) * 0.5,
        (hubY + s.spiderY) * 0.5 + 22,
        s.spiderX,
        s.spiderY
      );
      ctx.stroke();

      // Photorealistic fly cursor target
      if (s.inside && flyImg.complete && flyImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(s.mouseX, s.mouseY);
        ctx.rotate(s.flyAngle + Math.PI / 2);
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 6;
        const flySize = 30;
        ctx.drawImage(flyImg, -flySize / 2, -flySize / 2, flySize, flySize);
        ctx.restore();
      }

      // Photorealistic Regal Jumping Spider sprite
      if (spiderImg.complete && spiderImg.naturalWidth > 0) {
        const scuttle = moving ? Math.sin(s.stepPhase * 1.4) * 0.065 : 0;
        const spiderSize = 84 * (1 + s.pouncing * 0.32);

        ctx.save();
        ctx.translate(s.spiderX, s.spiderY);
        ctx.rotate(s.angle + Math.PI / 2 + scuttle);
        ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
        ctx.shadowBlur = 14 + s.pouncing * 10;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 10 + s.pouncing * 12;
        ctx.drawImage(
          spiderImg,
          -spiderSize / 2,
          -spiderSize / 2,
          spiderSize,
          spiderSize
        );
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      container.removeEventListener("pointermove", onStageMove);
      container.removeEventListener("pointerleave", onStageLeave);
      container.removeEventListener("click", onStageClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reducedMotion, stageRef, portalTarget]);

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full select-none items-center justify-center overflow-hidden"
    >
      {/* Soft radial spotlight blending seamlessly into #08090B */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(198, 164, 106, 0.08) 0%, rgba(17, 18, 22, 0.35) 45%, rgba(8, 9, 11, 0) 75%)",
        }}
      />

      {/* Full Name Central Wordmark (no initials) */}
      <div className="pointer-events-none relative z-10 px-6 text-center">
        <p className="font-serif text-5xl font-medium leading-[0.98] tracking-tight text-[#F3F0E9] sm:text-6xl">
          Manikanda
          <span className="block italic text-[#C6A46A]">Prabu.</span>
        </p>
        <p className="mt-4 font-mono text-[9px] tracking-[0.28em] text-[#92949A]">
          FULL-STACK · AI · 3D WEB
        </p>
      </div>

      {/* Floating photorealistic developer collectibles (clickable) */}
      {COLLECTIBLES.map((item, idx) => (
        <motion.button
          key={item.id}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject?.(item.projectId);
          }}
          title={`Open ${item.label} Case Study`}
          animate={
            reducedMotion
              ? undefined
              : { y: [0, idx % 2 === 0 ? -7 : 7, 0] }
          }
          transition={{
            duration: 4.4 + idx * 0.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`group absolute z-30 flex cursor-pointer flex-col items-center bg-transparent focus:outline-none ${item.pos}`}
        >
          <img
            src={item.img}
            alt={item.label}
            loading="eager"
            className="h-24 w-24 object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-110 sm:h-28 sm:w-28"
          />
          <span className="-mt-1 font-mono text-[8px] tracking-[0.22em] text-[#92949A] transition-colors group-hover:text-[#C6A46A]">
            {item.label}
          </span>
        </motion.button>
      ))}

      {portalTarget ? (
        createPortal(
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          />,
          portalTarget
        )
      ) : (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      )}

      <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#92949A]">
        <span>MOVE TO GUIDE · CLICK TO POUNCE</span>
      </div>
    </div>
  );
}
