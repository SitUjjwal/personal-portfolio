import { beforeEach, describe, expect, it } from "vitest";

import { MemoryProjectsRepository } from "@/lib/projects/memory-repository";
import {
  projectCreateSchema,
  projectQuerySchema,
  projectUpdateSchema,
} from "@/lib/validations/project";
import { matchesProjectQuery } from "@/lib/projects/mappers";
import {
  GET as listProjects,
  POST as createProjectRoute,
} from "@/app/api/projects/route";
import {
  DELETE as deleteProjectRoute,
  GET as getProjectRoute,
  PATCH as patchProjectRoute,
} from "@/app/api/projects/[id]/route";
import { memoryProjectsRepository } from "@/lib/projects/memory-repository";

describe("project validation", () => {
  it("accepts a valid project payload", () => {
    const parsed = projectCreateSchema.safeParse({
      title: "Atlas CRM",
      slug: "atlas-crm",
      description: "Customer relationship tooling with automation.",
      techStack: ["Next.js", "PostgreSQL"],
      githubUrl: "https://github.com/example/atlas-crm",
      liveUrl: "https://example.com/atlas",
      images: [
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      ],
      featured: true,
      sortOrder: 5,
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects invalid slug and empty tech stack", () => {
    const parsed = projectCreateSchema.safeParse({
      title: "Bad",
      slug: "Bad Slug",
      description: "Too short",
      techStack: [],
    });

    expect(parsed.success).toBe(false);
  });

  it("requires at least one field for updates", () => {
    expect(projectUpdateSchema.safeParse({}).success).toBe(false);
    expect(projectUpdateSchema.safeParse({ title: "Updated" }).success).toBe(
      true,
    );
  });

  it("parses list query params", () => {
    expect(
      projectQuerySchema.safeParse({ q: "next", tech: "React" }).success,
    ).toBe(true);
  });
});

describe("memory projects repository", () => {
  let repository: MemoryProjectsRepository;

  beforeEach(() => {
    repository = new MemoryProjectsRepository();
  });

  it("lists, filters by search and technology", async () => {
    const bySearch = await repository.list({ q: "analytics" });
    expect(bySearch.projects).toHaveLength(1);
    expect(bySearch.projects[0]?.slug).toBe("pulse-analytics");

    const byTech = await repository.list({ tech: "Go" });
    expect(byTech.projects).toHaveLength(1);
    expect(byTech.projects[0]?.title).toBe("Signal Desk");
  });

  it("supports full CRUD", async () => {
    const created = await repository.create({
      title: "Orbit Board",
      slug: "orbit-board",
      description: "Lightweight project board for remote teams.",
      techStack: ["React", "Supabase"],
      images: [],
      featured: false,
      sortOrder: 10,
    });

    expect(created.id).toBeTruthy();

    const updated = await repository.update(created.id, {
      title: "Orbit Board Pro",
      techStack: ["React", "Supabase", "Zod"],
    });
    expect(updated?.title).toBe("Orbit Board Pro");
    expect(updated?.techStack).toContain("Zod");

    const deleted = await repository.delete(created.id);
    expect(deleted).toBe(true);
    expect(await repository.getById(created.id)).toBeNull();
  });
});

describe("matchesProjectQuery", () => {
  it("matches title and tech independently", () => {
    const project = {
      id: "11111111-1111-4111-8111-111111111111",
      title: "Harbor Docs",
      slug: "harbor-docs",
      description: "Docs platform",
      techStack: ["Next.js", "MDX"],
      images: [],
      featured: false,
      sortOrder: 1,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    expect(matchesProjectQuery(project, { q: "harbor" })).toBe(true);
    expect(matchesProjectQuery(project, { tech: "MDX" })).toBe(true);
    expect(matchesProjectQuery(project, { tech: "Go" })).toBe(false);
  });
});

describe("projects API routes", () => {
  beforeEach(() => {
    memoryProjectsRepository.reset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.PROJECTS_ADMIN_TOKEN;
  });

  it("GET /api/projects returns projects and technologies", async () => {
    const response = await listProjects(
      new Request("http://localhost/api/projects?q=docs"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.projects.length).toBeGreaterThan(0);
    expect(body.technologies).toContain("Next.js");
  });

  it("POST /api/projects creates a project", async () => {
    const response = await createProjectRoute(
      new Request("http://localhost/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Nova Notes",
          slug: "nova-notes",
          description: "A focused notes app with realtime sync.",
          techStack: ["Next.js", "Supabase"],
          githubUrl: "https://github.com/example/nova-notes",
          liveUrl: "https://example.com/nova",
          images: [],
        }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.project.slug).toBe("nova-notes");
  });

  it("supports get, patch, and delete by id", async () => {
    const list = await memoryProjectsRepository.list();
    const existing = list.projects[0]!;

    const getResponse = await getProjectRoute(
      new Request(`http://localhost/api/projects/${existing.id}`),
      { params: Promise.resolve({ id: existing.id }) },
    );
    expect(getResponse.status).toBe(200);

    const patchResponse = await patchProjectRoute(
      new Request(`http://localhost/api/projects/${existing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated Title" }),
      }),
      { params: Promise.resolve({ id: existing.id }) },
    );
    const patched = await patchResponse.json();
    expect(patchResponse.status).toBe(200);
    expect(patched.project.title).toBe("Updated Title");

    const deleteResponse = await deleteProjectRoute(
      new Request(`http://localhost/api/projects/${existing.id}`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: existing.id }) },
    );
    expect(deleteResponse.status).toBe(200);
  });

  it("rejects unauthorized writes when admin token is set", async () => {
    process.env.PROJECTS_ADMIN_TOKEN = "secret-token";

    const response = await createProjectRoute(
      new Request("http://localhost/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Blocked",
          slug: "blocked",
          description: "Should not be created without auth.",
          techStack: ["Go"],
        }),
      }),
    );

    expect(response.status).toBe(401);
  });
});
