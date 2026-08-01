"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-1 flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium tracking-[0.18em] text-teal-700 uppercase dark:text-teal-300">
        Error
      </p>
      <h1 className="font-heading mt-3 text-3xl tracking-tight">
        Something went wrong
      </h1>
      <p className="text-muted-foreground mt-3 text-pretty">
        An unexpected error occurred while loading this page. You can try again.
      </p>
      <Button type="button" className="mt-8" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
