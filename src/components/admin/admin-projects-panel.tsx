"use client";

import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ProjectRecord } from "@/lib/validations/project";

function authHeaders(token: string): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type AdminProjectsPanelProps = {
  token: string;
  initialProjects: ProjectRecord[];
};

export function AdminProjectsPanel({
  token,
  initialProjects,
}: AdminProjectsPanelProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function refresh() {
    const response = await fetch("/api/projects");
    if (!response.ok) return;
    const body = (await response.json()) as { projects: ProjectRecord[] };
    setProjects(body.projects);
  }

  function saveProject(form: HTMLFormElement) {
    startTransition(async () => {
      const formData = new FormData(form);
      const title = String(formData.get("title") ?? "");
      const payload = {
        title,
        slug: String(formData.get("slug") || toSlug(title)),
        description: String(formData.get("description") ?? ""),
        techStack: String(formData.get("techStack") ?? "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        githubUrl: String(formData.get("githubUrl") ?? "") || undefined,
        liveUrl: String(formData.get("liveUrl") ?? "") || undefined,
        images: String(formData.get("images") ?? "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        featured: formData.get("featured") === "on",
        sortOrder: Number(formData.get("sortOrder") || 0),
      };

      const isEdit = Boolean(editingId);
      const response = await fetch(
        isEdit ? `/api/projects/${editingId}` : "/api/projects",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(token),
          },
          body: JSON.stringify(payload),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Project save failed.");
        return;
      }

      toast.success(isEdit ? "Project updated." : "Project created.");
      setEditingId(null);
      form.reset();
      await refresh();
    });
  }

  function removeProject(id: string) {
    startTransition(async () => {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      });
      if (!response.ok) {
        const body = await response.json();
        toast.error(body.error ?? "Delete failed.");
        return;
      }
      toast.success("Project deleted.");
      await refresh();
    });
  }

  const editing = projects.find((project) => project.id === editingId);

  return (
    <section
      aria-labelledby="projects-admin-heading"
      className="border-border/70 bg-background/70 rounded-2xl border p-5 sm:p-6"
    >
      <h2 id="projects-admin-heading" className="font-heading text-xl">
        Projects
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Title, description, GitHub/live links, aur photo URLs yahan se change
        karein — code edit ki zarurat nahi.
      </p>

      <form
        key={editingId ?? "new"}
        className="mt-5 space-y-4"
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          saveProject(event.currentTarget);
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="project-title">Title</FieldLabel>
            <Input
              id="project-title"
              name="title"
              required
              defaultValue={editing?.title}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-slug">Slug</FieldLabel>
            <Input
              id="project-slug"
              name="slug"
              placeholder="my-cool-project"
              defaultValue={editing?.slug}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-description">Description</FieldLabel>
            <Textarea
              id="project-description"
              name="description"
              required
              className="min-h-24"
              defaultValue={editing?.description}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-tech">
              Tech stack (comma separated)
            </FieldLabel>
            <Input
              id="project-tech"
              name="techStack"
              placeholder="Next.js, TypeScript, Supabase"
              defaultValue={editing?.techStack.join(", ")}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-github">GitHub URL</FieldLabel>
            <Input
              id="project-github"
              name="githubUrl"
              type="url"
              defaultValue={editing?.githubUrl}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-live">Live demo URL</FieldLabel>
            <Input
              id="project-live"
              name="liveUrl"
              type="url"
              defaultValue={editing?.liveUrl}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-images">
              Photo URLs (one per line)
            </FieldLabel>
            <Textarea
              id="project-images"
              name="images"
              className="min-h-24"
              placeholder="https://res.cloudinary.com/.../photo1.jpg"
              defaultValue={editing?.images.join("\n")}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="project-order">Sort order</FieldLabel>
            <Input
              id="project-order"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={editing?.sortOrder ?? 0}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={editing?.featured}
            />
            Featured project
          </label>
        </FieldGroup>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={isPending}
            className={cn(buttonVariants())}
          >
            {isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : editingId ? (
              <Pencil aria-hidden="true" data-icon="inline-start" />
            ) : (
              <Plus aria-hidden="true" data-icon="inline-start" />
            )}
            {editingId ? "Update project" : "Add project"}
          </button>
          {editingId ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditingId(null)}
            >
              Cancel edit
            </Button>
          ) : null}
        </div>
      </form>

      <ul className="mt-8 space-y-3" aria-label="Projects list">
        {projects.map((project) => (
          <li
            key={project.id}
            className="border-border/60 flex flex-col gap-3 rounded-xl border px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{project.title}</p>
              <p className="text-muted-foreground truncate text-sm">
                {project.techStack.join(" · ")}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditingId(project.id)}
              >
                <Pencil aria-hidden="true" data-icon="inline-start" />
                Edit
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Delete ${project.title}`}
                disabled={isPending}
                onClick={() => removeProject(project.id)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
