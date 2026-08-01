"use client";

import { Loader2, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { AdminAuthGate } from "@/components/admin/admin-auth-gate";
import { AdminProfilePanel } from "@/components/admin/admin-profile-panel";
import { AdminProjectsPanel } from "@/components/admin/admin-projects-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { CertificateRecord, ResumeRecord } from "@/lib/validations/media";
import type { ProjectRecord } from "@/lib/validations/project";
import type { SiteContent } from "@/lib/site-content/store";

function authHeaders(token: string): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type AdminUploadPanelProps = {
  initialResume: ResumeRecord | null;
  initialCertificates: CertificateRecord[];
  initialProjects: ProjectRecord[];
  initialContent: SiteContent;
};

export function AdminUploadPanel({
  initialResume,
  initialCertificates,
  initialProjects,
  initialContent,
}: AdminUploadPanelProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-medium tracking-[0.18em] text-teal-700 uppercase dark:text-teal-300">
          Admin
        </p>
        <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">
          Control panel
        </h1>
        <p className="text-muted-foreground max-w-2xl text-pretty">
          Password ke baad hi profile, projects, resume aur certificates edit ho
          sakte hain.
        </p>
        <div className="flex flex-wrap gap-3 pt-1 text-sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            ← Back to site
          </Link>
          <Link
            href="/admin/analytics"
            className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Analytics dashboard
          </Link>
        </div>
      </header>

      <AdminAuthGate>
        {(token) => (
          <AdminUnlockedPanel
            token={token}
            initialResume={initialResume}
            initialCertificates={initialCertificates}
            initialProjects={initialProjects}
            initialContent={initialContent}
          />
        )}
      </AdminAuthGate>
    </div>
  );
}

type AdminUnlockedPanelProps = AdminUploadPanelProps & {
  token: string;
};

function AdminUnlockedPanel({
  token,
  initialResume,
  initialCertificates,
  initialProjects,
  initialContent,
}: AdminUnlockedPanelProps) {
  const [resume, setResume] = useState<ResumeRecord | null>(initialResume);
  const [certificates, setCertificates] =
    useState<CertificateRecord[]>(initialCertificates);
  const [isPending, startTransition] = useTransition();

  async function refreshMedia() {
    const [resumeRes, certRes] = await Promise.all([
      fetch("/api/resume"),
      fetch("/api/certificates"),
    ]);
    if (resumeRes.ok) {
      const body = (await resumeRes.json()) as { resume: ResumeRecord };
      setResume(body.resume);
    } else {
      setResume(null);
    }
    if (certRes.ok) {
      const body = (await certRes.json()) as {
        certificates: CertificateRecord[];
      };
      setCertificates(body.certificates);
    }
  }

  function uploadResume(form: HTMLFormElement) {
    startTransition(async () => {
      const formData = new FormData(form);
      const response = await fetch("/api/resume/upload", {
        method: "POST",
        headers: authHeaders(token),
        body: formData,
      });
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Resume upload failed.");
        return;
      }
      toast.success("Resume uploaded.");
      form.reset();
      await refreshMedia();
    });
  }

  function uploadCertificate(form: HTMLFormElement) {
    startTransition(async () => {
      const formData = new FormData(form);
      const response = await fetch("/api/certificates", {
        method: "POST",
        headers: authHeaders(token),
        body: formData,
      });
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Certificate upload failed.");
        return;
      }
      toast.success("Certificate uploaded.");
      form.reset();
      await refreshMedia();
    });
  }

  function removeCertificate(id: string) {
    startTransition(async () => {
      const response = await fetch(`/api/certificates/${id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      });
      const body = await response.json();
      if (!response.ok) {
        toast.error(body.error ?? "Delete failed.");
        return;
      }
      toast.success("Certificate removed.");
      await refreshMedia();
    });
  }

  return (
    <>
      <AdminProfilePanel token={token} initialContent={initialContent} />
      <AdminProjectsPanel token={token} initialProjects={initialProjects} />

      <section
        aria-labelledby="resume-upload-heading"
        className="border-border/70 bg-background/70 rounded-2xl border p-5 sm:p-6"
      >
        <h2 id="resume-upload-heading" className="font-heading text-xl">
          Resume PDF
        </h2>
        {resume ? (
          <p className="text-muted-foreground mt-2 text-sm">
            Active: {resume.title} ·{" "}
            <a
              className="underline underline-offset-4"
              href="/api/resume/download"
            >
              download
            </a>
          </p>
        ) : (
          <p className="text-muted-foreground mt-2 text-sm">
            No active resume.
          </p>
        )}
        <form
          className="mt-5 space-y-4"
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            uploadResume(event.currentTarget);
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="resume-title">Title</FieldLabel>
              <Input
                id="resume-title"
                name="title"
                defaultValue={`${initialContent.fullName} — Resume`}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="resume-file">PDF file</FieldLabel>
              <Input
                id="resume-file"
                name="file"
                type="file"
                accept="application/pdf"
                required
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
              <Upload aria-hidden="true" data-icon="inline-start" />
            )}
            Upload resume
          </button>
        </form>
      </section>

      <section
        aria-labelledby="certificate-upload-heading"
        className="border-border/70 bg-background/70 rounded-2xl border p-5 sm:p-6"
      >
        <h2 id="certificate-upload-heading" className="font-heading text-xl">
          Certificates
        </h2>
        <form
          className="mt-5 space-y-4"
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            uploadCertificate(event.currentTarget);
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="cert-title">Title</FieldLabel>
              <Input id="cert-title" name="title" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="cert-issuer">Issuer</FieldLabel>
              <Input id="cert-issuer" name="issuer" />
            </Field>
            <Field>
              <FieldLabel htmlFor="cert-date">Issued on</FieldLabel>
              <Input id="cert-date" name="issuedOn" type="date" />
            </Field>
            <Field>
              <FieldLabel htmlFor="cert-url">Credential URL</FieldLabel>
              <Input id="cert-url" name="credentialUrl" type="url" />
            </Field>
            <Field>
              <FieldLabel htmlFor="cert-file">Image</FieldLabel>
              <Input
                id="cert-file"
                name="file"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                required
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
              <Upload aria-hidden="true" data-icon="inline-start" />
            )}
            Upload certificate
          </button>
        </form>

        <ul className="mt-8 space-y-3" aria-label="Uploaded certificates">
          {certificates.map((certificate) => (
            <li
              key={certificate.id}
              className="border-border/60 flex items-center justify-between gap-3 rounded-xl border px-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{certificate.title}</p>
                <p className="text-muted-foreground truncate text-sm">
                  {certificate.issuer}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${certificate.title}`}
                disabled={isPending}
                onClick={() => removeCertificate(certificate.id)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
