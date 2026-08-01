import { NextResponse } from "next/server";

import { sendContactEmail } from "@/lib/email/resend";
import { trackEvent } from "@/lib/analytics/store";
import { contactFormSchema } from "@/lib/validations/contact";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = contactFormSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await sendContactEmail(parsed.data);
    trackEvent({
      name: "contact_submit",
      path: "/#contact",
      metadata: { mode: result.mode },
    });

    return NextResponse.json({
      message: "Thanks — your message is on its way.",
      id: result.id,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to send message.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
