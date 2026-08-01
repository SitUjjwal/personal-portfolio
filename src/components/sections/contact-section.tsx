"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FadeIn } from "@/components/shared/fade-in";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/data/portfolio";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/lib/validations/contact";
import type { SiteContent } from "@/lib/site-content/store";

type ContactSectionProps = {
  content?: SiteContent;
};

export function ContactSection({ content }: ContactSectionProps) {
  const email = content?.email ?? siteConfig.email;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    setServerError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.error ?? "Something went wrong. Please try again.",
        );
      }

      toast.success(data.message ?? "Message sent successfully.");
      reset();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to send your message right now.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-border/60 scroll-mt-24 border-t bg-[radial-gradient(ellipse_at_bottom,_rgba(13,148,136,0.12),_transparent_60%)] py-20 sm:py-28 dark:bg-[radial-gradient(ellipse_at_bottom,_rgba(45,212,191,0.08),_transparent_55%)]"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="contact-heading"
            eyebrow="Contact"
            title="Let's build something solid"
            description={`Tell me about your project. I usually reply within a day at ${email}.`}
          />
        </FadeIn>

        <FadeIn delay={0.1} className="mx-auto mt-12 max-w-xl">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="rounded-2xl border border-white/35 bg-white/45 p-6 shadow-[0_8px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/5 dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
            aria-describedby={serverError ? "contact-server-error" : undefined}
          >
            <FieldGroup>
              <Field data-invalid={!!errors.name || undefined}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  placeholder="Jane Doe"
                  {...register("name")}
                />
                <FieldError id="name-error" errors={[errors.name]} />
              </Field>

              <Field data-invalid={!!errors.email || undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  placeholder="jane@company.com"
                  {...register("email")}
                />
                <FieldError id="email-error" errors={[errors.email]} />
              </Field>

              <Field data-invalid={!!errors.subject || undefined}>
                <FieldLabel htmlFor="subject">Subject</FieldLabel>
                <Input
                  id="subject"
                  aria-invalid={!!errors.subject}
                  aria-describedby={
                    errors.subject ? "subject-error" : undefined
                  }
                  placeholder="Project inquiry"
                  {...register("subject")}
                />
                <FieldError id="subject-error" errors={[errors.subject]} />
              </Field>

              <Field data-invalid={!!errors.message || undefined}>
                <FieldLabel htmlFor="message">Message</FieldLabel>
                <Textarea
                  id="message"
                  rows={5}
                  aria-invalid={!!errors.message}
                  aria-describedby={
                    errors.message ? "message-error" : undefined
                  }
                  placeholder="What are you looking to build?"
                  className="min-h-32"
                  {...register("message")}
                />
                <FieldError id="message-error" errors={[errors.message]} />
              </Field>
            </FieldGroup>

            {serverError ? (
              <p
                id="contact-server-error"
                role="alert"
                className="text-destructive mt-4 text-sm"
              >
                {serverError}
              </p>
            ) : null}

            <Button
              type="submit"
              className="mt-6 w-full sm:w-auto"
              size="lg"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                "Send message"
              )}
            </Button>
          </form>
        </FadeIn>
      </div>
    </section>
  );
}
