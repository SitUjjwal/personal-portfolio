"use client";

import { motion, useMotionTemplate, useMotionValue, useScroll } from "framer-motion";
import { useEffect } from "react";

export function PointerGlow() {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);
  const { scrollYProgress } = useScroll();
  const background = useMotionTemplate`radial-gradient(360px circle at ${x}px ${y}px, rgba(124,110,240,0.14), transparent 70%)`;

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  return (
    <>
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" style={{ background }} />
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-violet-500 to-cyan-400" style={{ scaleX: scrollYProgress }} />
    </>
  );
}
