import { z } from "zod";

export const assistantQuestionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Ask a slightly longer question.")
    .max(500, "Keep questions under 500 characters."),
});

export type AssistantQuestion = z.infer<typeof assistantQuestionSchema>;

export const analyticsEventSchema = z.object({
  name: z.enum([
    "page_view",
    "contact_submit",
    "resume_download",
    "assistant_question",
    "project_click",
  ]),
  path: z.string().trim().max(200).optional(),
  metadata: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .optional(),
});

export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
