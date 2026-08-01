import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/lib/projects/repository";
import { jsonError, parseJsonBody, requireAdmin } from "@/lib/api/http";
import {
  projectIdSchema,
  projectUpdateSchema,
} from "@/lib/validations/project";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);

  if (!parsedId.success) {
    return jsonError("Invalid project id.", 400);
  }

  try {
    const project = await getProjectById(parsedId.data);
    if (!project) return jsonError("Project not found.", 404);
    return Response.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load project.";
    return jsonError(message, 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid project id.", 400);
  }

  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const parsed = projectUpdateSchema.safeParse(data);
  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  try {
    const project = await updateProject(parsedId.data, parsed.data);
    if (!project) return jsonError("Project not found.", 404);
    return Response.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update project.";
    return jsonError(message, 500);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid project id.", 400);
  }

  try {
    const deleted = await deleteProject(parsedId.data);
    if (!deleted) return jsonError("Project not found.", 404);
    return Response.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete project.";
    return jsonError(message, 500);
  }
}
