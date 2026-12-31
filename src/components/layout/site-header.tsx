"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navItems } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  brandName: string;
};

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
    };

    const onScroll = () => {
      if (media.matches) {
        update();
        return;
      }
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-200",
        scrolled
          ? "border-border/60 bg-background/80 dark:bg-background/75 border-b shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#top"
          className="font-heading focus-visible:ring-ring text-xl tracking-tight transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:outline-none"
        >
          {brandName}
          <span className="text-cyan-700 dark:text-cyan-300">.</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-muted-foreground rounded-md px-3 py-2 text-sm transition-colors",
                "hover:bg-muted/70 hover:text-foreground focus-visible:outline-none",
                "focus-visible:ring-ring focus-visible:ring-2",
              )}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
          <ButtonLink href="#contact" className="ml-1" size="sm">
            Hire me
          </ButtonLink>
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-border/60 bg-background/95 w-[min(100%,20rem)] backdrop-blur-md"
            >
              <SheetHeader>
                <SheetTitle className="font-heading text-left text-xl">
                  {brandName}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile"
                className="mt-6 flex flex-col gap-1 px-4"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="text-foreground hover:bg-muted rounded-md px-3 py-3 text-base transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <ButtonLink
                  href="#contact"
                  className="mt-4"
                  onClick={() => setOpen(false)}
                >
                  Hire me
                </ButtonLink>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
