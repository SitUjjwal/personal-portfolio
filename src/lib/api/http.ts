import { NextResponse } from "next/server";

export function jsonError(error: string, status: number, issues?: unknown) {
  return NextResponse.json(
    issues === undefined ? { error } : { error, issues },
    { status },
  );
}

export function getAdminToken() {
  return (
    process.env.ADMIN_TOKEN?.trim() ||
    process.env.PROJECTS_ADMIN_TOKEN?.trim() ||
    ""
  );
}

export function requireAdmin(request: Request) {
  const expected = getAdminToken();

  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      return jsonError("Admin password is not configured on the server.", 500);
    }
    // Allow unauthenticated writes only in local/test when no token is set.
    return null;
  }

  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ")
    ? header.slice("Bearer ".length).trim()
    : null;

  if (!token || token !== expected) {
    return jsonError("Unauthorized. Wrong admin password.", 401);
  }

  return null;
}

export async function parseJsonBody(request: Request) {
  try {
    return { data: await request.json(), error: null as null };
  } catch {
    return {
      data: null,
      error: jsonError("Invalid JSON payload.", 400),
    };
  }
}

export async function readUploadFile(
  formData: FormData,
  fieldName: string,
  options: {
    maxBytes: number;
    allowedMimeTypes: string[];
  },
) {
  const value = formData.get(fieldName);
  if (!(value instanceof File)) {
    return { error: jsonError(`Missing file field "${fieldName}".`, 400) };
  }

  if (!options.allowedMimeTypes.includes(value.type)) {
    return {
      error: jsonError(
        `Unsupported file type "${value.type || "unknown"}".`,
        400,
      ),
    };
  }

  if (value.size > options.maxBytes) {
    return {
      error: jsonError(
        `File exceeds ${(options.maxBytes / (1024 * 1024)).toFixed(0)}MB limit.`,
        400,
      ),
    };
  }

  const buffer = Buffer.from(await value.arrayBuffer());
  return {
    file: value,
    buffer,
    error: null as null,
  };
}
