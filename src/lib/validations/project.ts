import { z } from "zod";

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.string().trim().url("Must be a valid URL.").optional(),
);

export const projectImageSchema = z
  .string()
  .trim()
  .url("Each image must be a valid URL.")
  .max(500);

export const projectTechSchema = z
  .string()
  .trim()
  .min(1, "Technology name is required.")
  .max(40, "Technology name must be under 40 characters.");

export const projectSlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case.");

export const projectCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be under 120 characters."),
  slug: projectSlugSchema,
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description must be under 2000 characters."),
  techStack: z
    .array(projectTechSchema)
    .min(1, "Add at least one technology.")
    .max(20, "Too many technologies."),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  images: z.array(projectImageSchema).max(12).default([]),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10_000).default(0),
});

export const projectUpdateSchema = projectCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export const projectQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  tech: z.string().trim().max(40).optional(),
});

export const projectIdSchema = z.string().uuid("Invalid project id.");

export const projectSchema = projectCreateSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type ProjectQuery = z.infer<typeof projectQuerySchema>;
export type ProjectRecord = z.infer<typeof projectSchema>;
