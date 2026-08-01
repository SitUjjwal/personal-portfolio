import { randomUUID } from "node:crypto";

import {
  collectTechnologies,
  matchesProjectQuery,
} from "@/lib/projects/mappers";
import type {
  ProjectCreateInput,
  ProjectQuery,
  ProjectRecord,
  ProjectUpdateInput,
} from "@/lib/validations/project";

const seedProjects: ProjectRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Northwind Commerce",
    slug: "northwind-commerce",
    description:
      "A headless storefront with realtime inventory, edge caching, and a modular checkout flow.",
    techStack: ["Next.js", "TypeScript", "Stripe", "PostgreSQL"],
    githubUrl: "https://github.com/example/northwind-commerce",
    liveUrl: "https://example.com/northwind",
    images: [
      "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Pulse Analytics",
    slug: "pulse-analytics",
    description:
      "Product analytics dashboard with streaming events, role-based access, and exportable reports.",
    techStack: ["React", "Node.js", "ClickHouse", "Redis"],
    githubUrl: "https://github.com/example/pulse-analytics",
    liveUrl: "https://example.com/pulse",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    sortOrder: 2,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Harbor Docs",
    slug: "harbor-docs",
    description:
      "Documentation platform with MDX, versioned content, and search that stays fast at scale.",
    techStack: ["Next.js", "MDX", "Algolia", "Tailwind"],
    githubUrl: "https://github.com/example/harbor-docs",
    liveUrl: "https://example.com/harbor",
    images: [
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: false,
    sortOrder: 3,
    createdAt: "2026-01-03T00:00:00.000Z",
    updatedAt: "2026-01-03T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Signal Desk",
    slug: "signal-desk",
    description:
      "Incident response toolkit with automated playbooks, Slack alerts, and audit trails.",
    techStack: ["Go", "React", "gRPC", "Kubernetes"],
    githubUrl: "https://github.com/example/signal-desk",
    liveUrl: "https://example.com/signal",
    images: [
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: false,
    sortOrder: 4,
    createdAt: "2026-01-04T00:00:00.000Z",
    updatedAt: "2026-01-04T00:00:00.000Z",
  },
];

function sortProjects(projects: ProjectRecord[]) {
  return [...projects].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.title.localeCompare(b.title);
  });
}

export class MemoryProjectsRepository {
  private projects: ProjectRecord[];

  constructor(initial: ProjectRecord[] = seedProjects) {
    this.projects = sortProjects(
      initial.map((project) => ({ ...project, images: [...project.images] })),
    );
  }

  async list(query: ProjectQuery = {}) {
    const filtered = this.projects.filter((project) =>
      matchesProjectQuery(project, query),
    );
    return {
      projects: sortProjects(filtered),
      technologies: collectTechnologies(this.projects),
    };
  }

  async getById(id: string) {
    return this.projects.find((project) => project.id === id) ?? null;
  }

  async create(input: ProjectCreateInput) {
    const now = new Date().toISOString();
    const project: ProjectRecord = {
      id: randomUUID(),
      ...input,
      githubUrl: input.githubUrl,
      liveUrl: input.liveUrl,
      images: input.images,
      createdAt: now,
      updatedAt: now,
    };
    this.projects = sortProjects([...this.projects, project]);
    return project;
  }

  async update(id: string, input: ProjectUpdateInput) {
    const index = this.projects.findIndex((project) => project.id === id);
    if (index === -1) return null;

    const current = this.projects[index]!;
    const updated: ProjectRecord = {
      ...current,
      ...input,
      images: input.images ?? current.images,
      updatedAt: new Date().toISOString(),
    };

    this.projects = sortProjects(
      this.projects.map((project, i) => (i === index ? updated : project)),
    );

    return updated;
  }

  async delete(id: string) {
    const exists = this.projects.some((project) => project.id === id);
    if (!exists) return false;
    this.projects = this.projects.filter((project) => project.id !== id);
    return true;
  }

  reset(initial: ProjectRecord[] = seedProjects) {
    this.projects = sortProjects(
      initial.map((project) => ({ ...project, images: [...project.images] })),
    );
  }
}

export const memoryProjectsRepository = new MemoryProjectsRepository();
