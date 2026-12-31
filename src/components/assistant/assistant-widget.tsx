"use client";

import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { useId, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "What are your main skills?",
  "Tell me about your recent experience",
  "Which projects use Next.js?",
];

export function AssistantWidget() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi — ask me about resume highlights, skills, or projects on this portfolio.",
    },
  ]);
  const [isPending, startTransition] = useTransition();

  function ask(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed || isPending) return;

    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setQuestion("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed }),
        });
        const body = (await response.json()) as {
          answer?: string;
          error?: string;
        };

        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            content: response.ok
              ? (body.answer ?? "I could not find an answer.")
              : (body.error ?? "Assistant is unavailable right now."),
          },
        ]);
      } catch {
        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            content: "Something went wrong. Please try again.",
          },
        ]);
      }
    });
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open ? (
        <section
          aria-labelledby={titleId}
          className="border-border/70 bg-background/95 flex h-[min(70vh,32rem)] w-[min(100vw-2rem,24rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl"
        >
          <header className="border-border/60 flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 id={titleId} className="font-heading text-lg tracking-tight">
                Portfolio assistant
              </h2>
              <p className="text-muted-foreground text-xs">
                Resume · skills · projects
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close assistant"
              onClick={() => setOpen(false)}
            >
              <X aria-hidden="true" />
            </Button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
            role="log"
            aria-live="polite"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={
                  message.role === "user"
                    ? "ml-8 rounded-2xl bg-cyan-700 px-3 py-2 text-sm text-white dark:bg-cyan-400 dark:text-cyan-950"
                    : "bg-muted text-foreground mr-8 rounded-2xl px-3 py-2 text-sm"
                }
              >
                {message.content}
              </div>
            ))}
          </div>

          <div className="border-border/60 space-y-2 border-t p-3">
            <div className="flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="xs"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => ask(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                ask(question);
              }}
            >
              <label className="sr-only" htmlFor="assistant-question">
                Ask a question
              </label>
              <Textarea
                id="assistant-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about skills or projects…"
                className="min-h-12 resize-none"
                rows={2}
              />
              <Button
                type="submit"
                size="icon"
                disabled={isPending || question.trim().length < 3}
                aria-label="Send question"
              >
                {isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Send aria-hidden="true" />
                )}
              </Button>
            </form>
          </div>
        </section>
      ) : null}

      <Button
        type="button"
        size="lg"
        className="rounded-full shadow-lg shadow-cyan-700/20"
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <MessageCircle aria-hidden="true" data-icon="inline-start" />
        Ask AI
      </Button>
    </div>
  );
}
