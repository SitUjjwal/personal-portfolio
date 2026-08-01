import Link from "next/link";

import { ButtonLink } from "@/components/shared/button-link";
import { navItems } from "@/data/portfolio";
import { getSiteContent } from "@/lib/site-content/store";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const content = getSiteContent();
  const social = [
    { label: "GitHub", href: content.githubUrl },
    { label: "LinkedIn", href: content.linkedinUrl },
    { label: "Email", href: `mailto:${content.email}` },
  ];

  return (
    <footer className="border-border/60 relative overflow-hidden border-t">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(13,148,136,0.12),_transparent_55%)] dark:bg-[radial-gradient(ellipse_at_bottom,_rgba(45,212,191,0.08),_transparent_50%)]"
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-heading text-2xl tracking-tight">
            {content.name}
            <span className="text-teal-700 dark:text-teal-300">.</span>
          </p>
          <p className="text-muted-foreground mt-3 max-w-sm text-sm text-pretty">
            {content.description}
          </p>
          <ButtonLink href="#contact" className="mt-6" size="sm">
            Start a project
          </ButtonLink>
        </div>

        <div>
          <p className="text-foreground text-sm font-medium tracking-wide">
            Navigate
          </p>
          <ul className="mt-4 space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-foreground focus-visible:ring-ring text-sm underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-foreground text-sm font-medium tracking-wide">
            Connect
          </p>
          <ul className="mt-4 space-y-2">
            {social.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground focus-visible:ring-ring text-sm underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none"
                  {...(link.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-border/50 relative border-t">
        <p className="text-muted-foreground mx-auto w-full max-w-6xl px-4 py-5 text-sm sm:px-6 lg:px-8">
          © {year} {content.fullName}. Built with care.
        </p>
      </div>
    </footer>
  );
}
