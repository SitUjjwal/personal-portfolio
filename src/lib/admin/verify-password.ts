import { timingSafeEqual } from "node:crypto";

import { getAdminToken, jsonError } from "@/lib/api/http";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

export function verifyAdminPassword(password: string) {
  const expected = getAdminToken();

  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false as const,
        error: jsonError(
          "Admin password is not configured on the server.",
          500,
        ),
      };
    }
    // Local/test without token: accept any non-empty password for DX.
    if (!password.trim()) {
      return {
        ok: false as const,
        error: jsonError("Password required.", 401),
      };
    }
    return { ok: true as const, token: password.trim() };
  }

  if (!safeEqual(password, expected)) {
    return {
      ok: false as const,
      error: jsonError("Wrong password.", 401),
    };
  }

  return { ok: true as const, token: expected };
}
