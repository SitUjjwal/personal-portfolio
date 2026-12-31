import { FadeIn } from "@/components/shared/fade-in";
import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { experience } from "@/data/portfolio";
import type { SiteContent } from "@/lib/site-content/store";

type AboutSectionProps = {
  content: SiteContent;
};

export function AboutSection({ content }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-border/60 scroll-mt-24 border-t py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="about-heading"
            eyebrow="About"
            title="Engineering with clarity and craft"
            description={`I'm ${content.fullName}, a full stack engineer who cares about maintainable systems, thoughtful UX, and shipping work that lasts.`}
          />
        </FadeIn>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <FadeIn delay={0.08}>
            <div className="text-muted-foreground space-y-5 text-base leading-relaxed sm:text-lg">
              <p>
                I work across the stack — designing interfaces that feel
                intentional, APIs that stay predictable, and delivery pipelines
                that keep teams moving.
              </p>
              <p>
                My focus is practical quality: accessible defaults, strong
                TypeScript boundaries, and performance budgets that survive
                real-world traffic.
              </p>
              <p className="text-foreground">{content.location}</p>
            </div>
          </FadeIn>

          <FadeIn delay={0.16}>
            <GlassCard>
              <ol className="space-y-6 border-l border-white/40 pl-6 dark:border-white/15">
                {experience.map((item) => (
                  <li key={`${item.company}-${item.role}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 -left-[1.66rem] size-2.5 rounded-full bg-cyan-600 dark:bg-cyan-400"
                    />
                    <p className="text-muted-foreground text-sm">
                      {item.period}
                    </p>
                    <h3 className="text-foreground mt-1 font-medium">
                      {item.role}
                    </h3>
                    <p className="text-sm text-cyan-800 dark:text-cyan-300">
                      {item.company}
                    </p>
                    <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ol>
            </GlassCard>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
