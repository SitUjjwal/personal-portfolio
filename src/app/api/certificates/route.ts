import { uploadMediaBuffer } from "@/lib/media/upload";
import { jsonError, readUploadFile, requireAdmin } from "@/lib/api/http";
import { createCertificate, listCertificates } from "@/lib/media/repository";
import { certificateCreateSchema } from "@/lib/validations/media";

export const runtime = "nodejs";

export async function GET() {
  try {
    const certificates = await listCertificates();
    return Response.json({ certificates });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load certificates.";
    return jsonError(message, 500);
  }
}

export async function POST(request: Request) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid multipart form data.", 400);
  }

  const parsed = certificateCreateSchema.safeParse({
    title: formData.get("title")?.toString(),
    issuer: formData.get("issuer")?.toString() ?? "",
    issuedOn: formData.get("issuedOn")?.toString() || undefined,
    credentialUrl: formData.get("credentialUrl")?.toString() || undefined,
    sortOrder: formData.get("sortOrder")?.toString() || "0",
  });

  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  const upload = await readUploadFile(formData, "file", {
    maxBytes: 6 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  });
  if (upload.error) return upload.error;

  try {
    const asset = await uploadMediaBuffer(upload.buffer, {
      folder: "certificates",
      mimeType: upload.file.type,
      filename: upload.file.name || "certificate.jpg",
      resourceType: "image",
    });

    const certificate = await createCertificate(parsed.data, asset);
    return Response.json({ certificate }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload certificate.";
    return jsonError(message, 500);
  }
}
