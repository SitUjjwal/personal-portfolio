"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/site-content/store";

function authHeaders(token: string): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type AdminProfilePanelProps = {
  token: string;
  initialContent: SiteContent;
};

export function AdminProfilePanel({
  token,
  initialContent,
}: AdminProfilePanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function saveProfile(form: HTMLFormElement) {
    startTransition(async () => {
      const formData = new FormData(form);
      const payload = {
        name: String(formData.get("name") ?? ""),
        fullName: String(formData.get("fullName") ?? ""),
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        email: String(formData.get("email") ?? ""),
        location: String(formData.get("location") ?? ""),
        githubUrl: String(formData.get("githubUrl") ?? ""),
        linkedinUrl: String(formData.get("linkedinUrl") ?? ""),
      };

      const response = await fetch("/api/site-content", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(token),
        },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Profile save failed.");
        return;
      }

      toast.success("Profile updated.");
      router.refresh();
    });
  }

  return (
    <section
      aria-labelledby="profile-admin-heading"
      className="border-border/70 bg-background/70 rounded-2xl border p-5 sm:p-6"
    >
      <h2 id="profile-admin-heading" className="font-heading text-xl">
        Profile & links
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Name, bio, email aur social links yahan se badlein.
      </p>

      <form
        className="mt-5 space-y-4"
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          saveProfile(event.currentTarget);
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="profile-name">Short name</FieldLabel>
            <Input
              id="profile-name"
              name="name"
              required
              defaultValue={initialContent.name}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-fullname">Full name</FieldLabel>
            <Input
              id="profile-fullname"
              name="fullName"
              required
              defaultValue={initialContent.fullName}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-title">Title</FieldLabel>
            <Input
              id="profile-title"
              name="title"
              required
              defaultValue={initialContent.title}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-description">Bio</FieldLabel>
            <Textarea
              id="profile-description"
              name="description"
              required
              className="min-h-24"
              defaultValue={initialContent.description}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-email">Email</FieldLabel>
            <Input
              id="profile-email"
              name="email"
              type="email"
              required
              defaultValue={initialContent.email}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-location">Location</FieldLabel>
            <Input
              id="profile-location"
              name="location"
              required
              defaultValue={initialContent.location}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-github">GitHub link</FieldLabel>
            <Input
              id="profile-github"
              name="githubUrl"
              type="url"
              required
              defaultValue={initialContent.githubUrl}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-linkedin">LinkedIn link</FieldLabel>
            <Input
              id="profile-linkedin"
              name="linkedinUrl"
              type="url"
              required
              defaultValue={initialContent.linkedinUrl}
            />
          </Field>
        </FieldGroup>

        <button
          type="submit"
          disabled={isPending}
          className={cn(buttonVariants())}
        >
          {isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Save aria-hidden="true" data-icon="inline-start" />
          )}
          Save profile
        </button>
      </form>
    </section>
  );
}
