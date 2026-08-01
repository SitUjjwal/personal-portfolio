import { createProject, listProjects } from "@/lib/projects/repository";
import { jsonError, parseJsonBody, requireAdmin } from "@/lib/api/http";
import {
  projectCreateSchema,
  projectQuerySchema,
} from "@/lib/validations/project";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsedQuery = projectQuerySchema.safeParse({
    q: searchParams.get("q") ?? undefined,
    tech: searchParams.get("tech") ?? undefined,
  });

  if (!parsedQuery.success) {
    return jsonError(
      "Invalid query parameters.",
      400,
      parsedQuery.error.flatten().fieldErrors,
    );
  }

  try {
    const result = await listProjects(parsedQuery.data);
    return Response.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load projects.";
    return jsonError(message, 500);
  }
}

export async function POST(request: Request) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const parsed = projectCreateSchema.safeParse(data);
  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  try {
    const project = await createProject(parsed.data);
    return Response.json({ project }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create project.";
    return jsonError(message, 500);
  }
}
