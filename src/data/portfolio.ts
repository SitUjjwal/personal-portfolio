import type {
  Experience,
  NavItem,
  SkillGroup,
  SocialLink,
} from "@/types/portfolio";

export const siteConfig = {
  name: "Ujjwal",
  fullName: "Ujjwal Sharan",
  title: "Full Stack Engineer",
  description:
    "I design and build resilient web products — from polished interfaces to reliable APIs.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ujjwal.dev",
  locale: "en_US",
  email: "hello@ujjwal.dev",
  location: "Remote · Worldwide",
} as const;

export const navItems: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Resume", href: "#resume" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

export const socialLinks: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com",
    icon: "github",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: "linkedin",
  },
  {
    label: "Email",
    href: `mailto:${siteConfig.email}`,
    icon: "email",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    category: "Frontend",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Accessibility",
    ],
  },
  {
    category: "Backend",
    skills: [
      "Node.js",
      "PostgreSQL",
      "REST & GraphQL",
      "Redis",
      "Auth & Security",
      "API Design",
    ],
  },
  {
    category: "Tooling",
    skills: [
      "Git & CI/CD",
      "Docker",
      "Testing",
      "Observability",
      "Design Systems",
      "Performance",
    ],
  },
];

export const experience: Experience[] = [
  {
    role: "Senior Full Stack Engineer",
    company: "Independent / Contract",
    period: "2023 — Present",
    description:
      "Shipping product features end-to-end for startups — architecture, UI systems, APIs, and deployment.",
  },
  {
    role: "Full Stack Engineer",
    company: "Product Studio",
    period: "2020 — 2023",
    description:
      "Built SaaS dashboards and customer-facing apps with a focus on reliability and maintainable code.",
  },
];
