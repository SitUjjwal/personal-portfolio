import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow ? (
        <p className="mb-3 text-sm font-medium tracking-[0.18em] text-cyan-700 uppercase dark:text-cyan-300">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-heading text-3xl font-medium tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-muted-foreground mt-4 text-base text-pretty sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
