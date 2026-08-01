import { getActiveResume } from "@/lib/media/repository";
import { trackEvent } from "@/lib/analytics/store";
import { jsonError } from "@/lib/api/http";

function dataUriToBuffer(dataUri: string) {
  const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(dataUri);
  if (!match) return null;

  const mimeType = match[1] || "application/octet-stream";
  const isBase64 = Boolean(match[2]);
  const payload = match[3] ?? "";
  const buffer = isBase64
    ? Buffer.from(payload, "base64")
    : Buffer.from(decodeURIComponent(payload), "utf8");

  return { buffer, mimeType };
}

export async function GET(request: Request) {
  try {
    const resume = await getActiveResume();
    if (!resume) {
      return jsonError("Resume not found.", 404);
    }

    const inline = new URL(request.url).searchParams.get("inline") === "1";
    const filename = `${resume.title.replace(/[^\w.-]+/g, "_")}.pdf`;
    const headers = {
      "Content-Type": resume.mimeType || "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
      "Cache-Control": "private, max-age=60",
    };

    if (resume.fileUrl.startsWith("data:")) {
      const parsed = dataUriToBuffer(resume.fileUrl);
      if (!parsed) {
        return jsonError("Stored resume file is invalid.", 500);
      }

      trackEvent({
        name: "resume_download",
        path: "/api/resume/download",
      });

      return new Response(parsed.buffer, {
        status: 200,
        headers: {
          ...headers,
          "Content-Type": parsed.mimeType || headers["Content-Type"],
        },
      });
    }

    const upstream = await fetch(resume.fileUrl, {
      cache: "no-store",
    });

    if (!upstream.ok || !upstream.body) {
      return jsonError("Unable to fetch resume file.", 502);
    }

    trackEvent({
      name: "resume_download",
      path: "/api/resume/download",
    });

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to download resume.";
    return jsonError(message, 500);
  }
}
