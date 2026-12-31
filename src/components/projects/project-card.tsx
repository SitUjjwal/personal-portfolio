"use client";

import { ArrowUpRight, Code2 } from "lucide-react";

import { ProjectGallery } from "@/components/projects/project-gallery";
import { ButtonLink } from "@/components/shared/button-link";
import { GlassCard } from "@/components/shared/glass-card";
import { Badge } from "@/components/ui/badge";
import type { ProjectRecord } from "@/lib/validations/project";

type ProjectCardProps = {
  project: ProjectRecord;
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <GlassCard as="article" className="flex h-full flex-col gap-0 p-0 sm:p-0">
      <ProjectGallery title={project.title} images={project.images} />
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-xl tracking-tight">
              {project.title}
            </h3>
            {project.featured ? (
              <Badge className="bg-cyan-700 text-white dark:bg-cyan-400 dark:text-cyan-950">
                Featured
              </Badge>
            ) : null}
          </div>
          <p className="text-muted-foreground mt-2 text-sm text-pretty">
            {project.description}
          </p>
        </div>

        <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
          {project.techStack.map((tech) => (
            <li key={tech}>
              <Badge
                variant="secondary"
                className="border border-white/30 bg-white/40 dark:border-white/10 dark:bg-white/10"
              >
                {tech}
              </Badge>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {project.liveUrl ? (
            <ButtonLink
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="sm"
              className="border-white/40 bg-white/35 backdrop-blur-md dark:border-white/15 dark:bg-white/5"
            >
              Live demo
              <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
            </ButtonLink>
          ) : null}
          {project.githubUrl ? (
            <ButtonLink
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
              size="sm"
            >
              <Code2 aria-hidden="true" data-icon="inline-start" />
              GitHub
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </GlassCard>
  );
}
