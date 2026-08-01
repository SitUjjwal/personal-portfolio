"use client";

import Image from "next/image";
import { ExternalLink, X } from "lucide-react";
import { useState } from "react";

import { ButtonLink } from "@/components/shared/button-link";
import { FadeIn } from "@/components/shared/fade-in";
import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { CertificateRecord } from "@/lib/validations/media";

type CertificatesSectionProps = {
  certificates: CertificateRecord[];
};

export function CertificatesSection({
  certificates,
}: CertificatesSectionProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = certificates.find((item) => item.id === activeId) ?? null;

  return (
    <section
      id="certificates"
      aria-labelledby="certificates-heading"
      className="border-border/60 bg-muted/20 scroll-mt-24 border-t py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            id="certificates-heading"
            eyebrow="Certificates"
            title="Credentials and coursework"
            description="A responsive gallery of certifications with optimized imagery."
          />
        </FadeIn>

        {certificates.length > 0 ? (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((certificate, index) => (
              <li key={certificate.id}>
                <FadeIn delay={0.05 * index} className="h-full">
                  <GlassCard className="flex h-full flex-col gap-0 overflow-hidden p-0 sm:p-0">
                    <button
                      type="button"
                      className="focus-visible:ring-ring relative aspect-[4/3] w-full overflow-hidden text-left focus-visible:ring-2 focus-visible:outline-none"
                      onClick={() => setActiveId(certificate.id)}
                      aria-label={`View ${certificate.title} certificate`}
                    >
                      <Image
                        src={certificate.imageUrl}
                        alt={`${certificate.title} certificate`}
                        fill
                        className="object-cover transition duration-300 hover:scale-[1.03]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </button>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <h3 className="font-heading text-lg tracking-tight">
                        {certificate.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        {certificate.issuer}
                        {certificate.issuedOn
                          ? ` · ${new Date(certificate.issuedOn).toLocaleDateString()}`
                          : ""}
                      </p>
                      {certificate.credentialUrl ? (
                        <ButtonLink
                          href={certificate.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="ghost"
                          size="sm"
                          className="mt-auto w-fit px-0"
                        >
                          Verify credential
                          <ExternalLink
                            aria-hidden="true"
                            data-icon="inline-end"
                          />
                        </ButtonLink>
                      ) : null}
                    </div>
                  </GlassCard>
                </FadeIn>
              </li>
            ))}
          </ul>
        ) : (
          <div
            className="border-border/80 mt-12 rounded-2xl border border-dashed px-6 py-16 text-center"
            role="status"
          >
            <p className="font-heading text-xl">No certificates yet</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Upload certificate images from the admin panel.
            </p>
          </div>
        )}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.title} preview`}
          onClick={() => setActiveId(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setActiveId(null);
          }}
        >
          <div
            className="bg-background relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-border/60 flex items-center justify-between border-b px-4 py-3">
              <div>
                <p className="font-medium">{active.title}</p>
                <p className="text-muted-foreground text-sm">{active.issuer}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close certificate preview"
                onClick={() => setActiveId(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <div className="bg-muted relative aspect-[4/3] w-full">
              <Image
                src={active.imageUrl}
                alt={`${active.title} full preview`}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 768px"
                priority
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
