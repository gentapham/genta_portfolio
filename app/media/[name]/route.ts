// Serves images uploaded from the admin (stored in /uploads, outside the build output).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { MEDIA_NAME, UPLOAD_DIR } from '@/lib/media';

const TYPES: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // strict allow-list: no path separators, so no directory traversal
  if (!MEDIA_NAME.test(name)) return new Response('Not found', { status: 404 });

  try {
    const file = await readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': TYPES[name.split('.').pop() ?? ''] ?? 'application/octet-stream',
        // file names contain a content hash, so they can be cached forever
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
