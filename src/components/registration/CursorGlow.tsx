"use client";

import { m, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/**
 * A soft gold glow and a ring that follow the mouse, the ring with a springy lag. The ring grows over
 * anything clickable. Only for mouse users who haven't asked for reduced motion.
 */
export function CursorGlow() {
  const reduced = useReducedMotion();
  const finePointer = useSyncExternalStore(noSubscription, () => window.matchMedia("(pointer: fine)").matches, () => false);
  const enabled = finePointer && !reduced;
  const [active, setActive] = useState(false);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const ringX = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const glowX = useSpring(x, { stiffness: 60, damping: 20 });
  const glowY = useSpring(y, { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      setActive(Boolean(target?.closest("a, button, input, textarea, label, [role=button]")));
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-0 size-[420px] rounded-full bg-[radial-gradient(circle,rgb(226_194_114/.35),transparent_65%)]"
        style={{ x: glowX, y: glowY, translateX: "-50%", translateY: "-50%" }}
      />
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[60] rounded-full border-[1.5px] border-red mix-blend-multiply"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{ width: active ? 52 : 28, height: active ? 52 : 28, opacity: active ? 0.9 : 0.6 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      />
    </>
  );
}
