import { z } from "zod";

export const resumeMetaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120)
    .default("Resume"),
});

export const certificateCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(160),
  issuer: z.string().trim().max(120).default(""),
  issuedOn: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? undefined : value,
    z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.")
      .optional(),
  ),
  credentialUrl: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().url().optional(),
  ),
  sortOrder: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const resumeRecordSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  fileUrl: z.string().url(),
  publicId: z.string().nullable().optional(),
  mimeType: z.string(),
  bytes: z.number().nullable().optional(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const certificateRecordSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  issuer: z.string(),
  issuedOn: z.string().nullable().optional(),
  imageUrl: z.string().url(),
  publicId: z.string().nullable().optional(),
  credentialUrl: z.string().url().nullable().optional(),
  sortOrder: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ResumeMetaInput = z.infer<typeof resumeMetaSchema>;
export type CertificateCreateInput = z.infer<typeof certificateCreateSchema>;
export type ResumeRecord = z.infer<typeof resumeRecordSchema>;
export type CertificateRecord = z.infer<typeof certificateRecordSchema>;
