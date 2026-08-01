import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
    >
      <Loader2
        className="size-8 animate-spin text-teal-700 dark:text-teal-300"
        aria-hidden="true"
      />
      <p className="text-muted-foreground text-sm">Loading portfolio…</p>
    </div>
  );
}
