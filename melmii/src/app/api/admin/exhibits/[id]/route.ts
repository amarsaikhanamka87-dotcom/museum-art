import type { NextRequest } from 'next/server';
import { ExhibitPatch } from '@/lib/exhibition/schema';
import type { Exhibit } from '@/lib/exhibition/types';
import { isAdmin, NOT_ALLOWED } from '@/server/exhibition/admin-session';
import { updateLayout } from '@/server/exhibition/store';

const NOT_FOUND = { error: 'Ийм бүтээл олдсонгүй.' };
const FAILED = { error: 'Хадгалж чадсангүй. Дахин оролдоно уу.' };

/** Applies only the fields that make sense for the exhibit's kind. */
function applyPatch(exhibit: Exhibit, patch: ReturnType<typeof ExhibitPatch.parse>): Exhibit {
  const { wall, elevation, size, x, rotation, scale, ...shared } = patch;
  if (exhibit.kind === 'painting') return { ...exhibit, ...shared, ...defined({ wall, elevation, size }) };
  return { ...exhibit, ...shared, ...defined({ x, rotation, scale }) };
}

function defined<T extends object>(fields: T): Partial<T> {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as Partial<T>;
}

export async function PATCH(request: NextRequest, context: RouteContext<'/api/admin/exhibits/[id]'>) {
  if (!(await isAdmin())) return Response.json(NOT_ALLOWED, { status: 401 });
  const { id } = await context.params;
  const parsed = ExhibitPatch.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Утгууд зөвшөөрөгдөх хязгаараас гарсан байна.' }, { status: 400 });

  try {
    const exhibit = await updateLayout((layout) => {
      const current = layout.exhibits.find((item) => item.id === id);
      if (!current) return { layout, result: null };
      const next = applyPatch(current, parsed.data);
      return { layout: { ...layout, exhibits: layout.exhibits.map((item) => (item.id === id ? next : item)) }, result: next };
    });
    return exhibit ? Response.json({ exhibit }) : Response.json(NOT_FOUND, { status: 404 });
  } catch {
    return Response.json(FAILED, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext<'/api/admin/exhibits/[id]'>) {
  if (!(await isAdmin())) return Response.json(NOT_ALLOWED, { status: 401 });
  const { id } = await context.params;

  try {
    const outcome = await updateLayout((layout) => {
      const current = layout.exhibits.find((item) => item.id === id);
      if (!current) return { layout, result: 'missing' as const };
      if (current.isBuiltIn) return { layout, result: 'built-in' as const };
      return { layout: { ...layout, exhibits: layout.exhibits.filter((item) => item.id !== id) }, result: 'deleted' as const };
    });
    if (outcome === 'missing') return Response.json(NOT_FOUND, { status: 404 });
    if (outcome === 'built-in') return Response.json({ error: 'Үндсэн цуглуулгын бүтээлийг устгахгүй, нууж болно.' }, { status: 409 });
    return Response.json({ deleted: id });
  } catch {
    return Response.json(FAILED, { status: 500 });
  }
}
