import { uploadMediaBuffer } from "@/lib/media/upload";
import { jsonError, readUploadFile, requireAdmin } from "@/lib/api/http";
import { upsertResume } from "@/lib/media/repository";
import { resumeMetaSchema } from "@/lib/validations/media";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid multipart form data.", 400);
  }

  const meta = resumeMetaSchema.safeParse({
    title: formData.get("title")?.toString() || "Resume",
  });
  if (!meta.success) {
    return jsonError(
      "Validation failed.",
      400,
      meta.error.flatten().fieldErrors,
    );
  }

  const upload = await readUploadFile(formData, "file", {
    maxBytes: 8 * 1024 * 1024,
    allowedMimeTypes: ["application/pdf"],
  });
  if (upload.error) return upload.error;

  try {
    const asset = await uploadMediaBuffer(upload.buffer, {
      folder: "resume",
      mimeType: upload.file.type || "application/pdf",
      filename: upload.file.name || "resume.pdf",
      resourceType: "raw",
    });

    const resume = await upsertResume(meta.data, asset, upload.buffer);
    return Response.json({ resume }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload resume.";
    return jsonError(message, 500);
  }
}
