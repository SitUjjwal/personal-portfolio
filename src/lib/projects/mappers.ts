import type { Database } from "@/types/database";
import type {
  ProjectCreateInput,
  ProjectQuery,
  ProjectRecord,
  ProjectUpdateInput,
} from "@/lib/validations/project";
import type { ProjectRow } from "@/types/database";

export function mapProjectRow(row: ProjectRow): ProjectRecord {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    techStack: row.tech_stack,
    githubUrl: row.github_url ?? undefined,
    liveUrl: row.live_url ?? undefined,
    images: row.images ?? [],
    featured: row.featured,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toProjectInsert(
  input: ProjectCreateInput,
): Database["public"]["Tables"]["projects"]["Insert"] {
  return {
    title: input.title,
    slug: input.slug,
    description: input.description,
    tech_stack: input.techStack,
    github_url: input.githubUrl ?? null,
    live_url: input.liveUrl ?? null,
    images: input.images,
    featured: input.featured,
    sort_order: input.sortOrder,
  };
}

export function toProjectUpdate(
  input: ProjectUpdateInput,
): Database["public"]["Tables"]["projects"]["Update"] {
  const payload: Database["public"]["Tables"]["projects"]["Update"] = {};

  if (input.title !== undefined) payload.title = input.title;
  if (input.slug !== undefined) payload.slug = input.slug;
  if (input.description !== undefined) payload.description = input.description;
  if (input.techStack !== undefined) payload.tech_stack = input.techStack;
  if (input.githubUrl !== undefined)
    payload.github_url = input.githubUrl ?? null;
  if (input.liveUrl !== undefined) payload.live_url = input.liveUrl ?? null;
  if (input.images !== undefined) payload.images = input.images;
  if (input.featured !== undefined) payload.featured = input.featured;
  if (input.sortOrder !== undefined) payload.sort_order = input.sortOrder;

  return payload;
}

export function matchesProjectQuery(
  project: ProjectRecord,
  query: ProjectQuery,
) {
  const search = query.q?.toLowerCase().trim();
  const tech = query.tech?.toLowerCase().trim();

  const matchesSearch =
    !search ||
    project.title.toLowerCase().includes(search) ||
    project.description.toLowerCase().includes(search) ||
    project.techStack.some((item) => item.toLowerCase().includes(search));

  const matchesTech =
    !tech || project.techStack.some((item) => item.toLowerCase() === tech);

  return matchesSearch && matchesTech;
}

export function collectTechnologies(projects: ProjectRecord[]) {
  return [...new Set(projects.flatMap((project) => project.techStack))].sort(
    (a, b) => a.localeCompare(b),
  );
}
