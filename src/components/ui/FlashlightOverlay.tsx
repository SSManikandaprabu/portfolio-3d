import { useEffect, useRef } from "react";

interface FlashlightOverlayProps {
  active: boolean;
  onClose: () => void;
}

export function FlashlightOverlay({ active, onClose }: FlashlightOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;

    const el = overlayRef.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    el.style.setProperty("--fx", `${currentX}px`);
    el.style.setProperty("--fy", `${currentY}px`);

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      targetX = touch.clientX;
      targetY = touch.clientY;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      el.style.setProperty("--fx", `${currentX.toFixed(1)}px`);
      el.style.setProperty("--fy", `${currentY.toFixed(1)}px`);
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, onClose]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        pointerEvents: "none",
        background:
          "radial-gradient(circle 220px at var(--fx, 50vw) var(--fy, 50vh), rgba(255, 224, 168, 0.10) 0%, rgba(255, 210, 140, 0.04) 38%, rgba(4, 5, 8, 0.88) 78%, rgba(4, 5, 8, 0.94) 100%)",
      }}
    />
  );
}
