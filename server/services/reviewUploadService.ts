import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ReviewImage } from '../../src/types/ssa';

export const MAX_REVIEW_IMAGES = 5;
export const MAX_REVIEW_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per image

const ALLOWED_MIMES: Record<string, { ext: string; magic: (buf: Buffer) => boolean }> = {
  'image/jpeg': {
    ext: 'jpg',
    magic: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  'image/png': {
    ext: 'png',
    magic: (b) =>
      b.length >= 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  'image/webp': {
    ext: 'webp',
    magic: (b) =>
      b.length >= 12 &&
      b.subarray(0, 4).toString('ascii') === 'RIFF' &&
      b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  'image/gif': {
    ext: 'gif',
    magic: (b) =>
      b.length >= 6 &&
      (b.subarray(0, 6).toString('ascii') === 'GIF87a' ||
        b.subarray(0, 6).toString('ascii') === 'GIF89a'),
  },
};

export function getReviewUploadDir(): string {
  const baseDir = path.resolve(process.cwd(), 'uploads', 'reviews');
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }
  return baseDir;
}

export function resolveConfinedReviewFile(filename: string): string | null {
  if (!/^[a-f0-9-]{8,64}\.(jpg|png|webp|gif)$/.test(filename)) {
    return null;
  }
  const baseDir = getReviewUploadDir();
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

export function validateReviewImageBuffer(
  buffer: Buffer,
  declaredMime: string,
): { ok: true; ext: string; mimeType: string } | { ok: false; reason: string } {
  const normalizedMime = declaredMime.toLowerCase().trim();
  const spec = ALLOWED_MIMES[normalizedMime];
  if (!spec) {
    return {
      ok: false,
      reason: 'Unsupported file type. Upload JPEG, PNG, WebP, or GIF photographs only.',
    };
  }
  if (!buffer || buffer.length === 0) {
    return { ok: false, reason: 'Uploaded image file is empty.' };
  }
  if (buffer.length > MAX_REVIEW_IMAGE_BYTES) {
    return { ok: false, reason: 'Each photograph must be 5 MB or smaller.' };
  }
  if (!spec.magic(buffer)) {
    return {
      ok: false,
      reason: 'File content does not match a valid JPEG, PNG, WebP, or GIF image signature.',
    };
  }
  return { ok: true, ext: spec.ext, mimeType: normalizedMime };
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim(),
  );
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  ext: string,
): Promise<ReviewImage> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'smart-shopping-assistant/reviews';

  const sigPayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(sigPayload).digest('hex');

  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(buffer)], { type: mimeType }), `review.${ext}`);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: 'POST', body: form },
  );

  if (!response.ok) {
    throw new Error('Cloud image storage rejected the upload. Please try again.');
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    bytes?: number;
  };
  if (!data.secure_url || !data.secure_url.startsWith('https://')) {
    throw new Error('Cloud image storage returned an invalid URL.');
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    mimeType,
    sizeBytes: data.bytes ?? buffer.length,
    storageProvider: 'cloudinary',
  };
}

function saveToLocalReviewStorage(
  buffer: Buffer,
  mimeType: string,
  ext: string,
): ReviewImage {
  const baseDir = getReviewUploadDir();
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(baseDir, filename);
  if (!targetPath.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid upload storage destination.');
  }
  fs.writeFileSync(targetPath, buffer);
  return {
    url: `/uploads/reviews/${filename}`,
    publicId: filename,
    mimeType,
    sizeBytes: buffer.length,
    storageProvider: 'local_uploads',
  };
}

export async function storeValidatedReviewImage(
  buffer: Buffer,
  declaredMime: string,
): Promise<ReviewImage> {
  const check = validateReviewImageBuffer(buffer, declaredMime);
  if (!check.ok) {
    throw new Error(check.reason);
  }
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(buffer, check.mimeType, check.ext);
  }
  return saveToLocalReviewStorage(buffer, check.mimeType, check.ext);
}

export function isValidReviewImageUrl(url: string | undefined): boolean {
  if (!url || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/reviews/')) {
    const filename = trimmed.slice('/uploads/reviews/'.length);
    return /^[a-f0-9-]{8,64}\.(jpg|png|webp|gif)$/.test(filename);
  }
  if (trimmed.startsWith('https://res.cloudinary.com/')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
    } catch {
      return false;
    }
  }
  return false;
}

export function removeLocalReviewImageIfUnused(
  url: string,
  allRemainingUrls: Set<string>,
): void {
  if (!url.startsWith('/uploads/reviews/') || allRemainingUrls.has(url)) return;
  const filename = url.slice('/uploads/reviews/'.length);
  const resolved = resolveConfinedReviewFile(filename);
  if (resolved && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore transient unlink errors
    }
  }
}
