import { answerPortfolioQuestion } from "@/lib/assistant/answer";
import { trackEvent } from "@/lib/analytics/store";
import { jsonError, parseJsonBody } from "@/lib/api/http";
import { assistantQuestionSchema } from "@/lib/validations/assistant";

export async function POST(request: Request) {
  const { data, error } = await parseJsonBody(request);
  if (error) return error;

  const parsed = assistantQuestionSchema.safeParse(data);
  if (!parsed.success) {
    return jsonError(
      "Validation failed.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  try {
    const result = await answerPortfolioQuestion(parsed.data.question);
    trackEvent({
      name: "assistant_question",
      path: "/assistant",
      metadata: { mode: result.mode },
    });

    return Response.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Assistant failed to respond.";
    return jsonError(message, 500);
  }
}
