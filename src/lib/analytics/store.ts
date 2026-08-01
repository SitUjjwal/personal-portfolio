import { randomUUID } from "node:crypto";

import type { AnalyticsEventInput } from "@/lib/validations/assistant";

export type AnalyticsEvent = AnalyticsEventInput & {
  id: string;
  createdAt: string;
};

const globalStore = globalThis as typeof globalThis & {
  __portfolioAnalytics?: AnalyticsEvent[];
};

function store() {
  if (!globalStore.__portfolioAnalytics) {
    globalStore.__portfolioAnalytics = [];
  }
  return globalStore.__portfolioAnalytics;
}

export function trackEvent(input: AnalyticsEventInput) {
  const event: AnalyticsEvent = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  };
  const events = store();
  events.push(event);
  if (events.length > 2000) {
    events.splice(0, events.length - 2000);
  }
  return event;
}

export function listEvents() {
  return [...store()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getAnalyticsSummary() {
  const events = listEvents();
  const counts = {
    page_view: 0,
    contact_submit: 0,
    resume_download: 0,
    assistant_question: 0,
    project_click: 0,
  };

  const pathCounts = new Map<string, number>();
  const recent = events.slice(0, 20);

  for (const event of events) {
    counts[event.name] += 1;
    if (event.path) {
      pathCounts.set(event.path, (pathCounts.get(event.path) ?? 0) + 1);
    }
  }

  const topPaths = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, count]) => ({ path, count }));

  return {
    totals: counts,
    totalEvents: events.length,
    topPaths,
    recent,
  };
}

export function resetAnalytics() {
  globalStore.__portfolioAnalytics = [];
}
