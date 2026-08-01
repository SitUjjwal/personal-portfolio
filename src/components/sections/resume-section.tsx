"use client";

import { Download, ExternalLink, FileText } from "lucide-react";

import { ButtonLink } from "@/components/shared/button-link";
import { FadeIn } from "@/components/shared/fade-in";
import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { ResumeRecord } from "@/lib/validations/media";

type ResumeSectionProps = {
  resume: ResumeRecord | null;
};

export function ResumeSection({ resume }: ResumeSectionProps) {
  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="border-border/60 scroll-mt-24 border-t py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="resume-heading"
            eyebrow="Resume"
            title="Preview and download"
            description="Review the latest resume in-browser, then download a PDF copy."
          />
        </FadeIn>

        <FadeIn delay={0.08} className="mt-12">
          {resume ? (
            <GlassCard className="space-y-5 p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-teal-700/10 p-2 text-teal-800 dark:bg-teal-300/10 dark:text-teal-200">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading text-xl tracking-tight">
                      {resume.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      PDF · updated{" "}
                      {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    render={
                      <a
                        href="/api/resume/download"
                        download
                        aria-label="Download resume PDF"
                      />
                    }
                    nativeButton={false}
                  >
                    <Download aria-hidden="true" data-icon="inline-start" />
                    Download PDF
                  </Button>
                  <ButtonLink
                    href={
                      resume.fileUrl.startsWith("data:")
                        ? "/api/resume/download?inline=1"
                        : resume.fileUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    className="border-white/40 bg-white/35 backdrop-blur-md dark:border-white/15 dark:bg-white/5"
                  >
                    Open
                    <ExternalLink aria-hidden="true" data-icon="inline-end" />
                  </ButtonLink>
                </div>
              </div>

              <div className="bg-background/70 overflow-hidden rounded-xl border border-white/30 dark:border-white/10">
                <iframe
                  title={`${resume.title} preview`}
                  src={
                    resume.fileUrl.startsWith("data:")
                      ? "/api/resume/download?inline=1#view=FitH"
                      : `${resume.fileUrl}#view=FitH`
                  }
                  className="h-[min(70vh,44rem)] w-full"
                  loading="lazy"
                />
              </div>
            </GlassCard>
          ) : (
            <div
              className="border-border/80 rounded-2xl border border-dashed px-6 py-16 text-center"
              role="status"
            >
              <p className="font-heading text-xl">Resume coming soon</p>
              <p className="text-muted-foreground mt-2 text-sm">
                Upload a PDF from the admin panel to enable preview and
                download.
              </p>
            </div>
          )}
        </FadeIn>
      </div>
    </section>
  );
}
