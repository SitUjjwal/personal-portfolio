import { randomUUID } from "node:crypto";

import type {
  CertificateCreateInput,
  CertificateRecord,
  ResumeMetaInput,
  ResumeRecord,
} from "@/lib/validations/media";
import type { UploadedAsset } from "@/lib/cloudinary";

const defaultResume: ResumeRecord | null = null;

// Add only certificates you have really earned (or upload them at /admin).
const defaultCertificates: CertificateRecord[] = [];

export class MemoryMediaRepository {
  private resume: ResumeRecord | null = defaultResume;
  private certificates: CertificateRecord[] = defaultCertificates.map(
    (item) => ({
      ...item,
    }),
  );

  reset() {
    this.resume = defaultResume;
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
