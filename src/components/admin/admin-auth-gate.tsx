"use client";

import { Loader2, Lock, LogOut } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const TOKEN_KEY = "admin-token";
const UNLOCKED_KEY = "admin-unlocked";

function subscribeAuth(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

/** Stable string snapshot — object snapshots break useSyncExternalStore. */
function getAuthSnapshot() {
  const token = window.sessionStorage.getItem(TOKEN_KEY) ?? "";
  const unlocked = window.sessionStorage.getItem(UNLOCKED_KEY) === "1";
  return unlocked && token ? `1:${token}` : "0:";
}

function getServerAuthSnapshot() {
  return "0:";
}

function persistAuth(token: string, unlocked: boolean) {
  if (unlocked && token) {
    window.sessionStorage.setItem(TOKEN_KEY, token);
    window.sessionStorage.setItem(UNLOCKED_KEY, "1");
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(UNLOCKED_KEY);
  }
  window.dispatchEvent(new Event("storage"));
}

function parseAuthSnapshot(snapshot: string) {
  if (!snapshot.startsWith("1:")) {
    return { token: "", unlocked: false };
  }
  return { token: snapshot.slice(2), unlocked: true };
}

export function useAdminAuth() {
  const snapshot = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot,
  );
  return parseAuthSnapshot(snapshot);
}

type AdminAuthGateProps = {
  title?: string;
  description?: string;
  children: (token: string) => ReactNode;
};

export function AdminAuthGate({
  title = "Admin login",
  description = "Sirf aap hi portfolio edit kar sakte ho. Password ke bina dusra person change nahi kar payega.",
  children,
}: AdminAuthGateProps) {
  const { token, unlocked } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [isPending, startTransition] = useTransition();

  const login = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const nextPassword = password.trim();
      if (!nextPassword) return;

      startTransition(async () => {
        const response = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: nextPassword }),
        });
        const body = (await response.json()) as { error?: string };
        if (!response.ok) {
          toast.error(body.error ?? "Wrong password.");
          persistAuth("", false);
          return;
        }

        persistAuth(nextPassword, true);
        setPassword("");
        toast.success("Unlocked. Ab aap edit kar sakte ho.");
      });
    },
    [password],
  );

  function logout() {
    persistAuth("", false);
    toast.message("Admin locked.");
  }

  if (!unlocked || !token) {
    return (
      <section
        aria-labelledby="admin-login-heading"
        className="border-border/70 bg-background/80 mx-auto w-full max-w-md rounded-2xl border p-6 shadow-sm sm:p-8"
      >
        <div className="mb-5 flex size-11 items-center justify-center rounded-full bg-cyan-700/10 text-cyan-800 dark:text-cyan-300">
          <Lock aria-hidden="true" className="size-5" />
        </div>
        <h1
          id="admin-login-heading"
          className="font-heading text-2xl tracking-tight"
        >
          {title}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm text-pretty">
          {description}
        </p>

        <form className="mt-6 space-y-4" method="post" onSubmit={login}>
          <Field>
            <FieldLabel htmlFor="admin-password">Password</FieldLabel>
            <Input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              required
            />
          </Field>
          <button
            type="submit"
            disabled={isPending || !password.trim()}
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            {isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Lock aria-hidden="true" data-icon="inline-start" />
            )}
            Unlock admin
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-border/60 bg-background/60 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
        <p className="text-muted-foreground text-sm">
          Admin unlocked for this browser tab.
        </p>
        <button
          type="button"
          onClick={logout}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <LogOut aria-hidden="true" data-icon="inline-start" />
          Lock
        </button>
      </div>
      {children(token)}
    </div>
  );
}
