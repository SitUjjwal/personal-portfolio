import {
  collectTechnologies,
  mapProjectRow,
  matchesProjectQuery,
  toProjectInsert,
  toProjectUpdate,
} from "@/lib/projects/mappers";
import { memoryProjectsRepository } from "@/lib/projects/memory-repository";
import {
  createSupabaseAdminClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type {
  ProjectCreateInput,
  ProjectQuery,
  ProjectRecord,
  ProjectUpdateInput,
} from "@/lib/validations/project";

export type ProjectsListResult = {
  projects: ProjectRecord[];
  technologies: string[];
  source: "supabase" | "memory";
};

async function listFromSupabase(
  query: ProjectQuery,
): Promise<ProjectsListResult> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const projects = (data ?? []).map(mapProjectRow);
  const filtered = projects.filter((project) =>
    matchesProjectQuery(project, query),
  );

  return {
    projects: filtered,
    technologies: collectTechnologies(projects),
    source: "supabase",
  };
}

export async function listProjects(
  query: ProjectQuery = {},
): Promise<ProjectsListResult> {
  if (isSupabaseConfigured()) {
    try {
      return await listFromSupabase(query);
    } catch (error) {
      console.warn(
        "Supabase unavailable, falling back to in-memory projects:",
        error,
      );
    }
  }

  const result = await memoryProjectsRepository.list(query);
  return { ...result, source: "memory" };
}

export async function getProjectById(id: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw new Error(error.message);
      return data ? mapProjectRow(data) : null;
    } catch (error) {
      console.warn(
        "Supabase unavailable, falling back to in-memory project lookup:",
        error,
      );
    }
  }

  return memoryProjectsRepository.getById(id);
}

export async function createProject(input: ProjectCreateInput) {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("projects")
      .insert(toProjectInsert(input))
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapProjectRow(data);
  }

  return memoryProjectsRepository.create(input);
}

export async function updateProject(id: string, input: ProjectUpdateInput) {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("projects")
      .update(toProjectUpdate(input))
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapProjectRow(data) : null;
  }

  return memoryProjectsRepository.update(id, input);
}

export async function deleteProject(id: string) {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseAdminClient();
    const existing = await getProjectById(id);
    if (!existing) return false;

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  return memoryProjectsRepository.delete(id);
}
