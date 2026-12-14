import type { NextRequest } from 'next/server';
import { readUpload } from '@/server/exhibition/uploads';

export async function GET(_request: NextRequest, context: RouteContext<'/api/uploads/[file]'>) {
  const { file } = await context.params;
  const upload = await readUpload(file);
  if (!upload) return new Response('Not found', { status: 404 });
  return new Response(upload.body, {
    headers: {
      'Content-Type': upload.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
