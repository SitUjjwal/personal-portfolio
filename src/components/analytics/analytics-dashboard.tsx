"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { AdminAuthGate } from "@/components/admin/admin-auth-gate";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/shared/glass-card";

type AnalyticsSummary = {
  totals: Record<string, number>;
  totalEvents: number;
  topPaths: Array<{ path: string; count: number }>;
  recent: Array<{
    id: string;
    name: string;
    path?: string;
    createdAt: string;
  }>;
};

const metricLabels: Record<string, string> = {
  page_view: "Page views",
  contact_submit: "Contact submissions",
  resume_download: "Resume downloads",
  assistant_question: "Assistant questions",
  project_click: "Project clicks",
};

export function AnalyticsDashboard() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-medium tracking-[0.18em] text-teal-700 uppercase dark:text-teal-300">
          Analytics
        </p>
        <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">
          Portfolio insights
        </h1>
        <p className="text-muted-foreground max-w-2xl text-pretty">
          Password unlock ke baad page views aur contact stats dikhenge.
        </p>
      </header>

      <AdminAuthGate title="Analytics login">
        {(token) => <AnalyticsUnlocked token={token} />}
      </AdminAuthGate>
    </div>
  );
}

function AnalyticsUnlocked({ token }: { token: string }) {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isPending, startTransition] = useTransition();

  const metrics = useMemo(
    () =>
      Object.entries(summary?.totals ?? {}).map(([key, value]) => ({
        key,
        label: metricLabels[key] ?? key,
        value,
      })),
    [summary],
  );

  function loadSummary() {
    startTransition(async () => {
      const response = await fetch("/api/analytics", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Unable to load analytics.");
        return;
      }
      setSummary(body as AnalyticsSummary);
    });
  }

  return (
    <>
      <GlassCard className="space-y-4">
        <Button type="button" onClick={loadSummary} disabled={isPending}>
          {isPending ? "Loading…" : "Refresh dashboard"}
        </Button>
      </GlassCard>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => (
          <li key={metric.key}>
            <GlassCard>
              <p className="text-muted-foreground text-sm">{metric.label}</p>
              <p className="font-heading mt-2 text-3xl tracking-tight">
                {metric.value}
              </p>
            </GlassCard>
          </li>
        ))}
      </ul>

      {summary ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard>
            <h2 className="font-heading text-xl">Top paths</h2>
            <ul className="mt-4 space-y-2">
              {summary.topPaths.map((item) => (
                <li
                  key={item.path}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted-foreground truncate">
                    {item.path}
                  </span>
                  <span className="font-medium">{item.count}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard>
            <h2 className="font-heading text-xl">Recent events</h2>
            <ul className="mt-4 space-y-2">
              {summary.recent.map((event) => (
                <li key={event.id} className="text-sm">
                  <p className="font-medium">{event.name}</p>
                  <p className="text-muted-foreground">
                    {event.path ?? "—"} ·{" "}
                    {new Date(event.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      ) : null}
    </>
  );
}
