"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type TypewriterProps = {
  phrases: string[];
  className?: string;
  typingSpeedMs?: number;
  deletingSpeedMs?: number;
  pauseMs?: number;
};

export function Typewriter({
  phrases,
  className,
  typingSpeedMs = 70,
  deletingSpeedMs = 40,
  pauseMs = 1800,
}: TypewriterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [displayText, setDisplayText] = useState(phrases[0] ?? "");
  const phraseIndexRef = useRef(0);
  const isDeletingRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion || phrases.length === 0) {
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    let active = true;

    const tick = () => {
      if (!active) return;

      const phraseIndex = phraseIndexRef.current;
      const currentPhrase = phrases[phraseIndex] ?? "";
      const isDeleting = isDeletingRef.current;

      setDisplayText((current) => {
        if (!isDeleting && current === currentPhrase) {
          timeout = setTimeout(() => {
            isDeletingRef.current = true;
            tick();
          }, pauseMs);
          return current;
        }

        if (!isDeleting) {
          const next = currentPhrase.slice(0, current.length + 1);
          timeout = setTimeout(tick, typingSpeedMs);
          return next;
        }

        if (current.length > 0) {
          const next = currentPhrase.slice(0, current.length - 1);
          timeout = setTimeout(tick, deletingSpeedMs);
          return next;
        }

        isDeletingRef.current = false;
        phraseIndexRef.current = (phraseIndex + 1) % phrases.length;
        timeout = setTimeout(tick, 280);
        return current;
      });
    };

    timeout = setTimeout(tick, typingSpeedMs);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [deletingSpeedMs, pauseMs, phrases, prefersReducedMotion, typingSpeedMs]);

  const visibleText = prefersReducedMotion ? (phrases[0] ?? "") : displayText;

  return (
    <span
      className={cn("inline-flex min-h-[1.2em] items-baseline", className)}
      aria-live="polite"
    >
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true">{visibleText}</span>
      <span
        aria-hidden="true"
        className={cn(
          "ml-0.5 inline-block h-[1em] w-[0.08em] translate-y-[0.08em] bg-current",
          prefersReducedMotion ? "opacity-0" : "animate-pulse",
        )}
      />
    </span>
  );
}
