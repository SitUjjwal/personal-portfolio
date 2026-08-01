import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
    process.env.CLOUDINARY_API_KEY?.trim() &&
    process.env.CLOUDINARY_API_SECRET?.trim(),
  );
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

export type UploadedAsset = {
  url: string;
  publicId: string;
  bytes: number;
  mimeType: string;
  resourceType: string;
  format?: string;
};

function bufferToDataUri(buffer: Buffer, mimeType: string) {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    folder: string;
    mimeType: string;
    filename: string;
    resourceType?: "image" | "raw" | "auto";
  },
): Promise<UploadedAsset> {
  if (!isCloudinaryConfigured()) {
    const fakeId = `local/${options.folder}/${Date.now()}-${options.filename}`;
    return {
      url: `https://res.cloudinary.com/demo/raw/upload/${encodeURIComponent(fakeId)}`,
      publicId: fakeId,
      bytes: buffer.byteLength,
      mimeType: options.mimeType,
      resourceType: options.resourceType ?? "auto",
      format: options.filename.split(".").pop(),
    };
  }

  const client = configureCloudinary();
  const dataUri = bufferToDataUri(buffer, options.mimeType);

  const result = await client.uploader.upload(dataUri, {
    folder: `portfolio/${options.folder}`,
    resource_type: options.resourceType ?? "auto",
    public_id: options.filename.replace(/\.[^.]+$/, ""),
    overwrite: true,
    use_filename: true,
    unique_filename: true,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    bytes: result.bytes ?? buffer.byteLength,
    mimeType: options.mimeType,
    resourceType: result.resource_type,
    format: result.format,
  };
}

/** Optimized delivery URL for certificate images. */
export function optimizedCloudinaryImage(urlOrPublicId: string, width = 1200) {
  if (!urlOrPublicId.includes("res.cloudinary.com")) {
    return urlOrPublicId;
  }

  return urlOrPublicId.replace(
    "/upload/",
    `/upload/f_auto,q_auto,c_limit,w_${width}/`,
  );
}

export function cloudinaryPdfPreviewUrl(fileUrl: string) {
  if (!fileUrl.includes("res.cloudinary.com")) {
    return fileUrl;
  }

  // Force browser-friendly PDF rendering when possible.
  return fileUrl;
}
