import { getActiveResume } from "@/lib/media/repository";
import { jsonError } from "@/lib/api/http";

export async function GET() {
  try {
    const resume = await getActiveResume();
    if (!resume) {
      return jsonError("Resume not found.", 404);
    }
    return Response.json({ resume });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load resume.";
    return jsonError(message, 500);
  }
}
