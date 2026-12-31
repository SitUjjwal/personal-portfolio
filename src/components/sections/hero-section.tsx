"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import Image from "next/image";

import { ButtonLink } from "@/components/shared/button-link";
import { Typewriter } from "@/components/shared/typewriter";
import type { SiteContent } from "@/lib/site-content/store";

const typedPhrases = [
  "calm, durable products",
  "accessible interfaces",
  "reliable APIs",
  "polished experiences",
];

type HeroSectionProps = {
  content: SiteContent;
};

export function HeroSection({ content }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(13,148,136,0.22),_transparent_55%),linear-gradient(180deg,_oklch(0.97_0.01_230)_0%,_oklch(0.99_0.005_100)_45%,_oklch(0.96_0.02_180)_100%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(45,212,191,0.14),_transparent_50%),linear-gradient(180deg,_oklch(0.18_0.02_240)_0%,_oklch(0.145_0.01_250)_50%,_oklch(0.16_0.03_180)_100%)]" />
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,oklch(0.7_0.02_230/0.1)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.7_0.02_230/0.1)_1px,transparent_1px)] [background-size:48px_48px] opacity-[0.28] dark:opacity-[0.12]" />
        {!prefersReducedMotion ? (
          <>
            <div className="animate-hero-drift absolute top-24 -left-24 size-72 rounded-full bg-cyan-400/20 blur-3xl will-change-transform dark:bg-cyan-400/12" />
            <div className="animate-hero-drift absolute right-0 bottom-10 size-80 rounded-full bg-sky-400/15 blur-3xl will-change-transform [animation-direction:reverse] [animation-duration:22s] dark:bg-cyan-400/8" />
          </>
        ) : null}
      </div>

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <Image
          src="/projects/profile.jpg"
          alt={content.fullName}
          width={288}
          height={288}
          priority
          className="mb-8 size-48 rounded-full object-cover ring-4 ring-violet-500/60 lg:absolute lg:right-8 lg:size-72"
        />
        <p className="font-heading w-fit bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-6xl tracking-tight text-transparent sm:text-7xl lg:text-8xl dark:from-violet-400 dark:to-cyan-300">
          {content.name}
        </p>

        <motion.h1
          id="hero-heading"
          className="mt-6 max-w-2xl text-2xl font-medium tracking-tight text-balance sm:text-3xl md:text-4xl"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: prefersReducedMotion ? 0 : 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {content.title} crafting{" "}
          <Typewriter
            phrases={typedPhrases}
            className="text-cyan-700 dark:text-cyan-300"
          />
        </motion.h1>

        <motion.p
          className="text-muted-foreground mt-5 max-w-xl text-base text-pretty sm:text-lg"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: prefersReducedMotion ? 0 : 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {content.description}
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap items-center gap-3"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: prefersReducedMotion ? 0 : 0.2,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <ButtonLink
            href="#work"
            size="lg"
            className="shadow-lg shadow-cyan-700/15"
          >
            View work
            <ArrowDownRight aria-hidden="true" data-icon="inline-end" />
          </ButtonLink>
          <ButtonLink
            href="#contact"
            variant="outline"
            size="lg"
            className="border-border/70 bg-background/50 backdrop-blur-sm"
          >
            Get in touch
          </ButtonLink>
        </motion.div>
      </div>
    </section>
  );
}
