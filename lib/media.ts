// Image uploads from the admin: validated, resized and re-encoded with sharp,
// stored under /uploads and served by app/media/[name]/route.ts.
import { createHash } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type { Field } from './model';

export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
export const MEDIA_NAME = /^[a-z0-9-]+\.(webp|jpg|png)$/;
const MAX_BYTES = 10 * 1024 * 1024;

export class UploadError extends Error {}

export async function saveImage(file: File, spec: NonNullable<Field['image']>): Promise<string> {
  if (!file.type.startsWith('image/')) throw new UploadError('File tải lên phải là ảnh (JPG, PNG, WebP).');
  if (file.size > MAX_BYTES) throw new UploadError('Ảnh quá lớn, tối đa 10MB.');

  const input = Buffer.from(await file.arrayBuffer());
  // limitInputPixels guards against decompression bombs (tiny file, enormous dimensions);
  // re-encoding below also drops EXIF/GPS metadata and anything hidden inside the file
  let pipeline = sharp(input, { limitInputPixels: 50_000_000, failOn: 'error' }).rotate(); // honour EXIF orientation
  pipeline = spec.height
    ? pipeline.resize(spec.width, spec.height, { fit: 'cover', position: 'centre' })
    : pipeline.resize({ width: spec.width, withoutEnlargement: true });

  let output: Buffer;
  try {
    output =
      spec.format === 'jpeg'
        ? await pipeline.jpeg({ quality: 84, mozjpeg: true }).toBuffer()
        : await pipeline.webp({ quality: 82 }).toBuffer();
  } catch {
    throw new UploadError('Không đọc được file ảnh này.');
  }

  // content hash in the name -> safe to cache forever, new upload = new URL
  const hash = createHash('sha1').update(output).digest('hex').slice(0, 10);
  const name = `${spec.prefix}-${hash}.${spec.format === 'jpeg' ? 'jpg' : 'webp'}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), output);
  return `/media/${name}`;
}

/** Remove a previously uploaded file. Seed images are kept. */
export async function removeImage(url: string | undefined): Promise<void> {
  if (!url?.startsWith('/media/')) return;
  const name = url.slice('/media/'.length);
  if (!MEDIA_NAME.test(name) || name.startsWith('seed-')) return;
  await unlink(path.join(UPLOAD_DIR, name)).catch(() => undefined);
}
