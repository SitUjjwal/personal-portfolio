import { z } from "zod";

export const siteContentSchema = z.object({
  name: z.string().trim().min(1).max(40),
  fullName: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(400),
  email: z.string().trim().email().max(120),
  location: z.string().trim().min(2).max(80),
  githubUrl: z.string().trim().url(),
  linkedinUrl: z.string().trim().url(),
});

export type SiteContentInput = z.infer<typeof siteContentSchema>;
