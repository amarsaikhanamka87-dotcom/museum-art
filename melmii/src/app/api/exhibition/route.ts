import { readLayout } from '@/server/exhibition/store';

export async function GET() {
  try {
    const layout = await readLayout();
    return Response.json(layout, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Үзэсгэлэнгийн мэдээлэл ачаалж чадсангүй.' }, { status: 503 });
  }
}
