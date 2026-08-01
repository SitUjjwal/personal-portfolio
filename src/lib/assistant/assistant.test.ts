import { beforeEach, describe, expect, it } from "vitest";

import { answerPortfolioQuestion } from "@/lib/assistant/answer";
import {
  buildFallbackAnswer,
  buildKnowledgeBase,
} from "@/lib/assistant/knowledge";
import {
  getAnalyticsSummary,
  resetAnalytics,
  trackEvent,
} from "@/lib/analytics/store";
import { POST as contactPost } from "@/app/api/contact/route";
import { POST as assistantPost } from "@/app/api/assistant/route";
import {
  GET as analyticsGet,
  POST as analyticsPost,
} from "@/app/api/analytics/route";

describe("assistant knowledge", () => {
  it("answers skill and project questions from portfolio context", async () => {
    delete process.env.OPENAI_API_KEY;
    const knowledge = await buildKnowledgeBase();
    const fallback = buildFallbackAnswer(
      "What Next.js projects do you have?",
      knowledge,
    );
    expect(fallback.toLowerCase()).toContain("next.js");

    const result = await answerPortfolioQuestion(
      "What are your frontend skills?",
    );
    expect(result.answer.toLowerCase()).toMatch(/react|typescript|next/);
    expect(result.mode).toBe("knowledge");
  });
});

describe("analytics store", () => {
  beforeEach(() => {
    resetAnalytics();
  });

  it("aggregates tracked events", () => {
    trackEvent({ name: "page_view", path: "/" });
    trackEvent({ name: "page_view", path: "/admin" });
    trackEvent({ name: "contact_submit", path: "/#contact" });

    const summary = getAnalyticsSummary();
    expect(summary.totals.page_view).toBe(2);
    expect(summary.totals.contact_submit).toBe(1);
    expect(summary.topPaths[0]?.path).toBeTruthy();
  });
});

describe("contact + assistant + analytics APIs", () => {
  beforeEach(() => {
    resetAnalytics();
    delete process.env.RESEND_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.ADMIN_TOKEN;
    delete process.env.PROJECTS_ADMIN_TOKEN;
  });

  it("sends contact messages in development mode without Resend", async () => {
    const response = await contactPost(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Jane Doe",
          email: "jane@example.com",
          subject: "Hello there",
          message: "I would love to collaborate on a product.",
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(getAnalyticsSummary().totals.contact_submit).toBe(1);
  });

  it("answers assistant questions", async () => {
    const response = await assistantPost(
      new Request("http://localhost/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "Tell me about your skills" }),
      }),
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.answer).toBeTruthy();
  });

  it("records public analytics events and protects summary reads", async () => {
    const post = await analyticsPost(
      new Request("http://localhost/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "page_view", path: "/" }),
      }),
    );
    expect(post.status).toBe(201);

    process.env.ADMIN_TOKEN = "secret";
    const unauthorized = await analyticsGet(
      new Request("http://localhost/api/analytics"),
    );
    expect(unauthorized.status).toBe(401);

    const authorized = await analyticsGet(
      new Request("http://localhost/api/analytics", {
        headers: { Authorization: "Bearer secret" },
      }),
    );
    expect(authorized.status).toBe(200);
  });
});
