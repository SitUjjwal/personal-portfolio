import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "li";
};

export function GlassCard({
  children,
  className,
  as: Component = "div",
}: GlassCardProps) {
  return (
    <Component
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/30 bg-white/45 p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl",
        "dark:border-white/10 dark:bg-white/5 dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)]",
        "transition-[transform,box-shadow,border-color] duration-300",
        "hover:-translate-y-1 hover:border-teal-500/30 hover:shadow-[0_16px_40px_rgba(13,148,136,0.12)]",
        "dark:hover:border-teal-300/25 dark:hover:shadow-[0_16px_40px_rgba(45,212,191,0.12)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-white/20"
      />
      {children}
    </Component>
  );
}
