import { isAdmin, NOT_ALLOWED } from '@/server/exhibition/admin-session';
import { createExhibit } from '@/server/exhibition/create-exhibit';
import { updateLayout } from '@/server/exhibition/store';

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json(NOT_ALLOWED, { status: 401 });
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: 'Маягт уншиж чадсангүй.' }, { status: 400 });

  try {
    const created = await createExhibit(form);
    if (!created.ok) return Response.json({ error: created.message }, { status: created.status });
    const exhibit = created.exhibit;
    await updateLayout((layout) => ({ layout: { ...layout, exhibits: [...layout.exhibits, exhibit] }, result: exhibit }));
    return Response.json({ exhibit }, { status: 201 });
  } catch {
    return Response.json({ error: 'Хадгалж чадсангүй. Дахин оролдоно уу.' }, { status: 500 });
  }
}
