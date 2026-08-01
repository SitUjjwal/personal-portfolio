import { deleteCertificate } from "@/lib/media/repository";
import { jsonError, requireAdmin } from "@/lib/api/http";
import { z } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: Request, context: RouteContext) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const { id } = await context.params;
  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid certificate id.", 400);
  }

  try {
    const deleted = await deleteCertificate(parsedId.data);
    if (!deleted) return jsonError("Certificate not found.", 404);
    return Response.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete certificate.";
    return jsonError(message, 500);
  }
}
