import { getSiteContent, updateSiteContent } from "@/lib/site-content/store";
import { jsonError, parseJsonBody, requireAdmin } from "@/lib/api/http";
import { siteContentSchema } from "@/lib/validations/site-content";

export async function GET() {
  return Response.json({ content: getSiteContent() });
}

export async function PUT(request: Request) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const parsed = siteContentSchema.safeParse(data);
  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  const content = updateSiteContent(parsed.data);
  return Response.json({ content });
}
