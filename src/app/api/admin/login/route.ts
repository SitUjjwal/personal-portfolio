import { parseJsonBody } from "@/lib/api/http";
import { verifyAdminPassword } from "@/lib/admin/verify-password";

export async function POST(request: Request) {
  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const password =
    typeof data === "object" &&
    data !== null &&
    "password" in data &&
    typeof (data as { password: unknown }).password === "string"
      ? (data as { password: string }).password
      : "";

  const result = verifyAdminPassword(password);
  if (!result.ok) return result.error;

  return Response.json({ ok: true });
}
