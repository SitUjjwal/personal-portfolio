import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
  type UploadedAsset,
} from "@/lib/cloudinary";
import {
  createSupabaseAdminClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

const BUCKET = "portfolio-media";

async function ensureMediaBucket() {
  const supabase = createSupabaseAdminClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((bucket) => bucket.name === BUCKET);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 8 * 1024 * 1024,
    });
    if (error && !error.message.toLowerCase().includes("already")) {
      throw new Error(`Unable to create storage bucket: ${error.message}`);
    }
  }
}

async function uploadBufferToSupabaseStorage(
  buffer: Buffer,
  options: {
    folder: string;
    mimeType: string;
    filename: string;
  },
): Promise<UploadedAsset> {
  const supabase = createSupabaseAdminClient();
  await ensureMediaBucket();

  const safeName = options.filename.replace(/[^\w.-]+/g, "_");
  const path = `${options.folder}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: options.mimeType,
    upsert: true,
  });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return {
    url: data.publicUrl,
    publicId: path,
    bytes: buffer.byteLength,
    mimeType: options.mimeType,
    resourceType: options.mimeType.startsWith("image/") ? "image" : "raw",
    format: safeName.split(".").pop(),
  };
}

function uploadBufferAsDataUri(
  buffer: Buffer,
  options: {
    folder: string;
    mimeType: string;
    filename: string;
  },
): UploadedAsset {
  const dataUri = `data:${options.mimeType};base64,${buffer.toString("base64")}`;
  return {
    url: dataUri,
    publicId: `inline/${options.folder}/${options.filename}`,
    bytes: buffer.byteLength,
    mimeType: options.mimeType,
    resourceType: options.mimeType.startsWith("image/") ? "image" : "raw",
    format: options.filename.split(".").pop(),
  };
}

/**
 * Prefer Cloudinary → Supabase Storage → inline data URI (local/dev).
 */
export async function uploadMediaBuffer(
  buffer: Buffer,
  options: {
    folder: string;
    mimeType: string;
    filename: string;
    resourceType?: "image" | "raw" | "auto";
  },
): Promise<UploadedAsset> {
  if (isCloudinaryConfigured()) {
    return uploadBufferToCloudinary(buffer, options);
  }

  if (isSupabaseConfigured()) {
    try {
      return await uploadBufferToSupabaseStorage(buffer, options);
    } catch (error) {
      console.warn("Supabase storage upload failed, using data URI:", error);
    }
  }

  return uploadBufferAsDataUri(buffer, options);
}
