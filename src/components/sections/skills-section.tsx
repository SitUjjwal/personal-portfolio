import { FadeIn } from "@/components/shared/fade-in";
import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { skillGroups } from "@/data/portfolio";

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-border/60 scroll-mt-24 border-t py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="skills-heading"
            eyebrow="Skills"
            title="Tools I reach for daily"
            description="A practical stack for shipping reliable product experiences."
          />
        </FadeIn>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, index) => (
            <li key={group.category} className="h-full">
              <FadeIn delay={0.08 * index} className="h-full">
                <GlassCard className="h-full">
                  <h3 className="font-heading text-xl tracking-tight">
                    {group.category}
                  </h3>
                  <ul className="mt-4 space-y-2">
                    {group.skills.map((skill) => (
                      <li
                        key={skill}
                        className="text-muted-foreground border-b border-white/25 py-2 text-sm last:border-b-0 dark:border-white/10"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
