import { Resend } from "resend";

import type { ContactFormValues } from "@/lib/validations/contact";
import { siteConfig } from "@/data/portfolio";

export function isResendConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendContactEmail(values: ContactFormValues) {
  if (!isResendConfigured()) {
    console.warn(
      "RESEND_API_KEY is not configured; skipping outbound email and logging the inquiry.",
    );
    console.info("[contact]", {
      name: values.name,
      email: values.email,
      subject: values.subject,
    });
    return { id: `local_${Date.now()}`, mode: "dev" as const };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const to = process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";

  const { data, error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: values.email,
    subject: `[Portfolio] ${values.subject}`,
    text: [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Subject: ${values.subject}`,
      "",
      values.message,
    ].join("\n"),
    html: `
      <div style="font-family: system-ui, sans-serif; line-height: 1.5;">
        <h2 style="margin-bottom: 8px;">New portfolio inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(values.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(values.email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(values.subject)}</p>
        <p style="white-space: pre-wrap;">${escapeHtml(values.message)}</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { id: data?.id ?? "unknown", mode: "resend" as const };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
