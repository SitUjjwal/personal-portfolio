"use client";

import { Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";

import { ProjectCard } from "@/components/projects/project-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectRecord } from "@/lib/validations/project";
import { cn } from "@/lib/utils";

type ProjectsExplorerProps = {
  initialProjects: ProjectRecord[];
  technologies: string[];
};

export function ProjectsExplorer({
  initialProjects,
  technologies,
}: ProjectsExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);

  const filteredProjects = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return initialProjects.filter((project) => {
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.techStack.some((tech) => tech.toLowerCase().includes(query));

      const matchesTech =
        !selectedTech ||
        project.techStack.some(
          (tech) => tech.toLowerCase() === selectedTech.toLowerCase(),
        );

      return matchesSearch && matchesTech;
    });
  }, [deferredSearch, initialProjects, selectedTech]);

  return (
    <div className="mt-10 space-y-8">
      <div className="flex flex-col gap-4">
        <label className="relative block max-w-xl">
          <span className="sr-only">Search projects</span>
          <Search
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, description, or tech…"
            className="h-10 border-white/40 bg-white/45 pl-9 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
            autoComplete="off"
          />
        </label>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter by technology"
        >
          <Button
            type="button"
            size="sm"
            variant={selectedTech === null ? "default" : "outline"}
            onClick={() => setSelectedTech(null)}
            className={cn(
              selectedTech === null
                ? undefined
                : "border-white/40 bg-white/35 backdrop-blur-md dark:border-white/15 dark:bg-white/5",
            )}
          >
            All
          </Button>
          {technologies.map((tech) => {
            const active = selectedTech === tech;
            return (
              <Button
                key={tech}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setSelectedTech(active ? null : tech)}
                className={cn(
                  active
                    ? undefined
                    : "border-white/40 bg-white/35 backdrop-blur-md dark:border-white/15 dark:bg-white/5",
                )}
              >
                {tech}
              </Button>
            );
          })}
          {(search || selectedTech) && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setSearch("");
                setSelectedTech(null);
              }}
            >
              <X aria-hidden="true" data-icon="inline-start" />
              Clear
            </Button>
          )}
        </div>

        <p className="text-muted-foreground text-sm" aria-live="polite">
          Showing {filteredProjects.length} of {initialProjects.length} projects
          {selectedTech ? (
            <>
              {" "}
              tagged{" "}
              <Badge variant="secondary" className="align-middle">
                {selectedTech}
              </Badge>
            </>
          ) : null}
        </p>
      </div>

      {filteredProjects.length > 0 ? (
        <ul className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <li key={project.id} className="h-full">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <div
          className="border-border/80 bg-background/40 rounded-2xl border border-dashed px-6 py-16 text-center"
          role="status"
        >
          <p className="font-heading text-xl tracking-tight">
            No projects found
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            Try a different search term or clear the technology filter.
          </p>
        </div>
      )}
    </div>
  );
}
