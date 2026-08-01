import { randomUUID } from "node:crypto";

import type {
  CertificateCreateInput,
  CertificateRecord,
  ResumeMetaInput,
  ResumeRecord,
} from "@/lib/validations/media";
import type { UploadedAsset } from "@/lib/cloudinary";

const defaultResume: ResumeRecord = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  title: "Ujjwal Sharma — Resume",
  fileUrl:
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  publicId: null,
  mimeType: "application/pdf",
  bytes: 13264,
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const defaultCertificates: CertificateRecord[] = [
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    title: "Full Stack Web Development",
    issuer: "Meta",
    issuedOn: "2024-06-15",
    imageUrl:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1200&q=80",
    publicId: null,
    credentialUrl: "https://example.com/credential/meta-fs",
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    title: "AWS Cloud Practitioner",
    issuer: "Amazon Web Services",
    issuedOn: "2023-11-02",
    imageUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    publicId: null,
    credentialUrl: "https://example.com/credential/aws-cp",
    sortOrder: 2,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    title: "TypeScript Professional",
    issuer: "Frontend Masters",
    issuedOn: "2025-02-20",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    publicId: null,
    credentialUrl: null,
    sortOrder: 3,
    createdAt: "2026-01-03T00:00:00.000Z",
    updatedAt: "2026-01-03T00:00:00.000Z",
  },
];

export class MemoryMediaRepository {
  private resume: ResumeRecord | null = { ...defaultResume };
  private certificates: CertificateRecord[] = defaultCertificates.map(
    (item) => ({
      ...item,
    }),
  );

  reset() {
    this.resume = { ...defaultResume };
    this.certificates = defaultCertificates.map((item) => ({ ...item }));
  }

  async getActiveResume() {
    return this.resume?.isActive ? this.resume : null;
  }

  async upsertResume(meta: ResumeMetaInput, asset: UploadedAsset) {
    const now = new Date().toISOString();
    this.resume = {
      id: this.resume?.id ?? randomUUID(),
      title: meta.title,
      fileUrl: asset.url,
      publicId: asset.publicId,
      mimeType: asset.mimeType,
      bytes: asset.bytes,
      isActive: true,
      createdAt: this.resume?.createdAt ?? now,
      updatedAt: now,
    };
    return this.resume;
  }

  async listCertificates() {
    return [...this.certificates].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.title.localeCompare(b.title);
    });
  }

  async createCertificate(input: CertificateCreateInput, asset: UploadedAsset) {
    const now = new Date().toISOString();
    const record: CertificateRecord = {
      id: randomUUID(),
      title: input.title,
      issuer: input.issuer,
      issuedOn: input.issuedOn ?? null,
      imageUrl: asset.url,
      publicId: asset.publicId,
      credentialUrl: input.credentialUrl ?? null,
      sortOrder: input.sortOrder,
      createdAt: now,
      updatedAt: now,
    };
    this.certificates = [...this.certificates, record];
    return record;
  }

  async deleteCertificate(id: string) {
    const exists = this.certificates.some((item) => item.id === id);
    if (!exists) return false;
    this.certificates = this.certificates.filter((item) => item.id !== id);
    return true;
  }
}

export const memoryMediaRepository = new MemoryMediaRepository();
