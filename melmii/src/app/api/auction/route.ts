import { getBidder } from '@/server/auction/bidder';
import { getRepository } from '@/server/auction/repository';

export async function GET() {
  try {
    const bidder = await getBidder();
    const snapshot = await getRepository().snapshot(bidder);
    return Response.json(snapshot, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Дуудлага худалдааны мэдээлэл ачаалж чадсангүй.' }, { status: 503 });
  }
}
