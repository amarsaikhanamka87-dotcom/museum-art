import { z } from 'zod';
import { adminMode, endSession, isAdmin, passwordMatches, startSession } from '@/server/exhibition/admin-session';

export async function GET() {
  return Response.json({ isAdmin: await isAdmin(), mode: adminMode() }, { headers: { 'Cache-Control': 'no-store' } });
}

const Login = z.object({ password: z.string().min(1).max(200) });

export async function POST(request: Request) {
  if (adminMode() !== 'password') return Response.json({ error: 'Нууц үгээр нэвтрэх тохиргоо хийгдээгүй байна.' }, { status: 400 });
  const parsed = Login.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Нууц үгээ оруулна уу.' }, { status: 400 });
  if (!passwordMatches(parsed.data.password)) {
    // Slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return Response.json({ error: 'Нууц үг буруу байна.' }, { status: 401 });
  }
  await startSession();
  return Response.json({ isAdmin: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ isAdmin: false });
}
