import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

import {
  buildFallbackAnswer,
  buildKnowledgeBase,
  rankKnowledgeChunks,
} from "@/lib/assistant/knowledge";
import { siteConfig } from "@/data/portfolio";

export function isOpenAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export async function answerPortfolioQuestion(question: string) {
  const knowledge = await buildKnowledgeBase();
  const contextChunks = rankKnowledgeChunks(question, knowledge, 5);
  const context =
    contextChunks.length > 0
      ? contextChunks
          .map((chunk) => `- ${chunk.title}: ${chunk.content}`)
          .join("\n")
      : knowledge
          .slice(0, 4)
          .map((chunk) => `- ${chunk.title}: ${chunk.content}`)
          .join("\n");

  if (!isOpenAIConfigured()) {
    return {
      answer: buildFallbackAnswer(question, knowledge),
      mode: "knowledge" as const,
      sources: contextChunks.map((chunk) => chunk.title),
    };
  }

  const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const { text } = await generateText({
    model: openai(process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"),
    system: `You are an AI assistant for ${siteConfig.fullName}'s portfolio website. Answer only using the provided context about resume, skills, experience, and projects. Be concise, friendly, and accurate. If the answer is not in the context, say you do not have that detail and suggest contacting ${siteConfig.email}.`,
    prompt: `Context:\n${context}\n\nQuestion: ${question}`,
  });

  return {
    answer: text.trim(),
    mode: "openai" as const,
    sources: contextChunks.map((chunk) => chunk.title),
  };
}
