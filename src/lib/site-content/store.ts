import { siteConfig, socialLinks } from "@/data/portfolio";

export type SiteContent = {
  name: string;
  fullName: string;
  title: string;
  description: string;
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
};

const defaults: SiteContent = {
  name: siteConfig.name,
  fullName: siteConfig.fullName,
  title: siteConfig.title,
  description: siteConfig.description,
  email: siteConfig.email,
  location: siteConfig.location,
  githubUrl:
    socialLinks.find((link) => link.icon === "github")?.href ??
    "https://github.com",
  linkedinUrl:
    socialLinks.find((link) => link.icon === "linkedin")?.href ??
    "https://linkedin.com",
};

const globalStore = globalThis as typeof globalThis & {
  __portfolioSiteContent?: SiteContent;
};

export function getSiteContent(): SiteContent {
  return { ...(globalStore.__portfolioSiteContent ?? defaults) };
}

export function updateSiteContent(patch: Partial<SiteContent>): SiteContent {
  const next = {
    ...getSiteContent(),
    ...patch,
  };
  globalStore.__portfolioSiteContent = next;
  return next;
}

export function resetSiteContent() {
  globalStore.__portfolioSiteContent = { ...defaults };
}
