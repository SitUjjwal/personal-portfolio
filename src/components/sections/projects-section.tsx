import { FadeIn } from "@/components/shared/fade-in";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProjectsExplorer } from "@/components/projects/projects-explorer";
import { listProjects } from "@/lib/projects/repository";

export async function ProjectsSection() {
  const { projects, technologies, source } = await listProjects();

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-border/60 bg-muted/20 scroll-mt-24 border-t py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="work-heading"
            eyebrow="Work"
            title="Selected projects"
            description="Search and filter live project data — cards, galleries, GitHub, and demos powered by Supabase when configured."
          />
        </FadeIn>

        <p className="sr-only">Data source: {source}</p>

        <ProjectsExplorer
          initialProjects={projects}
          technologies={technologies}
        />
      </div>
    </section>
  );
}
