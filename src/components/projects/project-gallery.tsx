"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

type ProjectGalleryProps = {
  title: string;
  images: string[];
};

export function ProjectGallery({ title, images }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="bg-muted/60 text-muted-foreground flex aspect-[16/10] items-center justify-center text-sm">
        No preview images
      </div>
    );
  }

  const activeImage = images[activeIndex] ?? images[0]!;

  return (
    <div className="space-y-2">
      <div className="bg-muted/40 relative aspect-[16/10] overflow-hidden">
        <Image
          src={activeImage}
          alt={`${title} screenshot ${activeIndex + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority={false}
        />
      </div>
      {images.length > 1 ? (
        <ul
          className="flex gap-2 overflow-x-auto pb-1"
          aria-label={`${title} gallery`}
        >
          {images.map((image, index) => (
            <li key={image}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={index === activeIndex}
                className={cn(
                  "relative size-14 overflow-hidden rounded-md border transition",
                  index === activeIndex
                    ? "border-cyan-600 ring-2 ring-cyan-600/30 dark:border-cyan-300"
                    : "border-white/30 opacity-80 hover:opacity-100 dark:border-white/10",
                )}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
