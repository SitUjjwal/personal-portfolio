import type {
  Experience,
  NavItem,
  SkillGroup,
  SocialLink,
} from "@/types/portfolio";

export const siteConfig = {
  name: "Ujjwal",
  fullName: "Ujjwal Sharan",
  title: "Full Stack Web Developer",
  description: "Computer Science undergraduate with strong foundations in Data Structures, Algorithms, and full-stack web development.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
  email: "ujjwalsharan82@gmail.com",
  location: "India",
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
    href: "https://github.com/SitUjjwal",
    icon: "github",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ujjwal-sharan-05a822302",
    icon: "linkedin",
  },
  {
    label: "Email",
    href: `mailto:${siteConfig.email}`,
    icon: "email",
  },
];

export const skillGroups: SkillGroup[] = [
  { category: "Frontend", skills: ["React", "TypeScript"] },
  { category: "Backend", skills: ["Node.js", "Python", "PostgreSQL", "MongoDB"] },
  { category: "DevOps and data", skills: ["AWS", "Docker", "Git", "CI/CD", "Data Analysis", "Data Science"] },
];

export const experience: Experience[] = [
  { role: "Quality Inspector Dispatch", company: "ASK Automotive Limited", period: "Oct 2024 — Present", description: "Inspecting finished products against quality standards and drawings, preparing dispatch reports and reporting defects." },
  { role: "Quality Inspector", company: "ASK Automotive Limited", period: "Jun 2020 — Dec 2022", description: "Quality inspection." },
];
