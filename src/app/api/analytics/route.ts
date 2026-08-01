import { getAnalyticsSummary, trackEvent } from "@/lib/analytics/store";
import { jsonError, parseJsonBody, requireAdmin } from "@/lib/api/http";
import { analyticsEventSchema } from "@/lib/validations/assistant";

export async function GET(request: Request) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  return Response.json(getAnalyticsSummary());
}

export async function POST(request: Request) {
  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const parsed = analyticsEventSchema.safeParse(data);
  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  const event = trackEvent(parsed.data);
  return Response.json({ event }, { status: 201 });
}
