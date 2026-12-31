import { optimizedCloudinaryImage, type UploadedAsset } from "@/lib/cloudinary";
import { memoryMediaRepository } from "@/lib/media/memory-repository";
import {
  createSupabaseAdminClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type {
  CertificateCreateInput,
  CertificateRecord,
  ResumeMetaInput,
  ResumeRecord,
} from "@/lib/validations/media";
import type { CertificateRow, ResumeAssetRow } from "@/types/database";

const STORAGE_BUCKET = "portfolio-media";
const RESUME_META_PATH = "resume/meta.json";
const RESUME_FILE_PATH = "resume/current.pdf";

function mapResume(row: ResumeAssetRow): ResumeRecord {
  return {
    id: row.id,
    title: row.title,
    fileUrl: row.file_url,
    publicId: row.public_id,
    mimeType: row.mime_type,
    bytes: row.bytes,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCertificate(row: CertificateRow): CertificateRecord {
  return {
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    issuedOn: row.issued_on,
    imageUrl: optimizedCloudinaryImage(row.image_url),
    publicId: row.public_id,
    credentialUrl: row.credential_url,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function shouldFallbackToMemory(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("PGRST205") ||
    message.includes("schema cache") ||
    message.includes("Could not find the table") ||
    message.includes("relation") ||
    message.includes("does not exist")
  );
}

async function ensureMediaBucket() {
  const supabase = createSupabaseAdminClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((bucket) => bucket.name === STORAGE_BUCKET);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(STORAGE_BUCKET, {
      public: true,
      fileSizeLimit: 8 * 1024 * 1024,
    });
    if (error && !error.message.toLowerCase().includes("already")) {
      throw new Error(error.message);
    }
  }
}

async function getResumeFromStorage(): Promise<ResumeRecord | null> {
  const supabase = createSupabaseAdminClient();
  await ensureMediaBucket();

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(RESUME_META_PATH);

  if (error || !data) return null;

  const meta = JSON.parse(await data.text()) as ResumeRecord;
  const { data: publicData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(RESUME_FILE_PATH);

  return {
    ...meta,
    fileUrl: `${publicData.publicUrl}?t=${encodeURIComponent(meta.updatedAt)}`,
    isActive: true,
  };
}

async function upsertResumeToStorage(
  meta: ResumeMetaInput,
  asset: UploadedAsset,
  fileBuffer?: Buffer,
): Promise<ResumeRecord> {
  const supabase = createSupabaseAdminClient();
  await ensureMediaBucket();

  const now = new Date().toISOString();
  const existing = await getResumeFromStorage();

  if (fileBuffer) {
    const { error: fileError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(RESUME_FILE_PATH, fileBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });
    if (fileError) throw new Error(fileError.message);
  }

  const { data: publicData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(RESUME_FILE_PATH);

  const record: ResumeRecord = {
    id: existing?.id ?? crypto.randomUUID(),
    title: meta.title,
    fileUrl: `${publicData.publicUrl}?t=${encodeURIComponent(now)}`,
    publicId: asset.publicId || RESUME_FILE_PATH,
    mimeType: asset.mimeType || "application/pdf",
    bytes: asset.bytes,
    isActive: true,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  const { error: metaError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(RESUME_META_PATH, JSON.stringify(record), {
      contentType: "application/json",
      upsert: true,
    });
  if (metaError) throw new Error(metaError.message);

  return record;
}

export async function getActiveResume() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("resume_assets")
        .select("*")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (data) return mapResume(data);
    } catch (error) {
      console.warn("Supabase resume read failed, trying storage/memory:", error);
      if (shouldFallbackToMemory(error)) {
        try {
          const fromStorage = await getResumeFromStorage();
          if (fromStorage) return fromStorage;
        } catch (storageError) {
          console.warn("Resume storage read failed:", storageError);
        }
      }
    }
  }

  return memoryMediaRepository.getActiveResume();
}

export async function listCertificates() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("certificates")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);
      return (data ?? []).map(mapCertificate);
    } catch (error) {
      console.warn(
        "Supabase certificates read failed, falling back to memory:",
        error,
      );
    }
  }

  return memoryMediaRepository.listCertificates();
}

export async function upsertResume(
  meta: ResumeMetaInput,
  asset: UploadedAsset,
  fileBuffer?: Buffer,
) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      await supabase
        .from("resume_assets")
        .update({ is_active: false })
        .eq("is_active", true);

      const { data, error } = await supabase
        .from("resume_assets")
        .insert({
          title: meta.title,
          file_url: asset.url,
          public_id: asset.publicId,
          mime_type: asset.mimeType,
          bytes: asset.bytes,
          is_active: true,
        })
        .select("*")
        .single();

      if (error) throw new Error(error.message);

      // Keep a durable storage copy even when the SQL table works.
      if (fileBuffer) {
        try {
          await upsertResumeToStorage(meta, asset, fileBuffer);
        } catch (storageError) {
          console.warn("Resume storage mirror failed:", storageError);
        }
      }

      return mapResume(data);
    } catch (error) {
      if (!shouldFallbackToMemory(error)) throw error;
      console.warn("Resume upsert table missing, using storage:", error);
      try {
        return await upsertResumeToStorage(meta, asset, fileBuffer);
      } catch (storageError) {
        console.warn("Resume storage upsert failed:", storageError);
      }
    }
  }

  return memoryMediaRepository.upsertResume(meta, asset);
}

export async function createCertificate(
  input: CertificateCreateInput,
  asset: UploadedAsset,
) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("certificates")
        .insert({
          title: input.title,
          issuer: input.issuer,
          issued_on: input.issuedOn ?? null,
          image_url: asset.url,
          public_id: asset.publicId,
          credential_url: input.credentialUrl ?? null,
          sort_order: input.sortOrder,
        })
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return mapCertificate(data);
    } catch (error) {
      if (!shouldFallbackToMemory(error)) throw error;
      console.warn("Certificate create fallback to memory:", error);
    }
  }

  return memoryMediaRepository.createCertificate(input, asset);
}

export async function deleteCertificate(id: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data: existing, error: findError } = await supabase
        .from("certificates")
        .select("id")
        .eq("id", id)
        .maybeSingle();

      if (findError) throw new Error(findError.message);
      if (!existing) return false;

      const { error } = await supabase
        .from("certificates")
        .delete()
        .eq("id", id);
      if (error) throw new Error(error.message);
      return true;
    } catch (error) {
      if (!shouldFallbackToMemory(error)) throw error;
      console.warn("Certificate delete fallback to memory:", error);
    }
  }

  return memoryMediaRepository.deleteCertificate(id);
}
