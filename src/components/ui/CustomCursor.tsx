import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor({ disabled }: { disabled: boolean }) {
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springX = useSpring(cursorX, { stiffness: 420, damping: 32, mass: 0.4 });
  const springY = useSpring(cursorY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (disabled) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("a, button, [role='button'], input, textarea");
      setHoveringInteractive(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [disabled, visible, cursorX, cursorY]);

  if (disabled || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] hidden md:block"
      style={{
        x: springX,
        y: springY,
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      <motion.div
        animate={{
          width: hoveringInteractive ? 44 : 28,
          height: hoveringInteractive ? 44 : 28,
          borderColor: hoveringInteractive
            ? "rgba(198, 164, 106, 0.85)"
            : "rgba(243, 240, 233, 0.35)",
          backgroundColor: hoveringInteractive
            ? "rgba(198, 164, 106, 0.08)"
            : "transparent",
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex items-center justify-center rounded-full border"
      >
        <div className="h-1 w-1 rounded-full bg-[#C6A46A]" />
      </motion.div>
    </motion.div>
  );
}
