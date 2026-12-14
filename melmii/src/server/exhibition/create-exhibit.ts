import 'server-only';
import { randomUUID } from 'node:crypto';
import { NewPainting, NewSculpture } from '@/lib/exhibition/schema';
import type { Exhibit } from '@/lib/exhibition/types';
import { saveUpload } from './uploads';

export type CreateResult = { ok: true; exhibit: Exhibit } | { ok: false; status: number; message: string };

const INVALID: CreateResult = { ok: false, status: 400, message: 'Мэдээлэл дутуу эсвэл буруу байна. Талбаруудаа шалгана уу.' };

function parseJson(value: FormDataEntryValue | null): unknown {
  if (typeof value !== 'string') return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function fileFrom(form: FormData): File | null {
  const file = form.get('file');
  return file instanceof File && file.size > 0 ? file : null;
}

/** Builds a new exhibit from the admin's multipart form: `kind`, `data` (JSON) and an optional `file`. */
export async function createExhibit(form: FormData): Promise<CreateResult> {
  const kind = form.get('kind');
  const data = parseJson(form.get('data'));
  const file = fileFrom(form);
  const base = { id: `custom-${randomUUID().slice(0, 8)}`, lotId: null, isBuiltIn: false, isHidden: false };

  if (kind === 'painting') {
    const parsed = NewPainting.safeParse(data);
    if (!parsed.success) return INVALID;
    if (!file) return { ok: false, status: 400, message: 'Зургийн файлаа сонгоно уу.' };
    const saved = await saveUpload(file, 'image');
    if (!saved.ok) return { ok: false, status: 400, message: saved.message };
    const { width, height, ...fields } = parsed.data;
    return { ok: true, exhibit: { ...base, ...fields, kind: 'painting', image: { src: saved.src, width, height } } };
  }

  if (kind === 'sculpture') {
    const parsed = NewSculpture.safeParse(data);
    if (!parsed.success) return INVALID;
    const { width, height, ...fields } = parsed.data;
    const needsFile = fields.form === 'model' || fields.form === 'cutout';
    if (!needsFile) return { ok: true, exhibit: { ...base, ...fields, kind: 'sculpture', asset: null } };
    if (!file) return { ok: false, status: 400, message: fields.form === 'model' ? '.glb загвараа сонгоно уу.' : 'PNG зургаа сонгоно уу.' };
    const saved = await saveUpload(file, fields.form === 'model' ? 'model' : 'image');
    if (!saved.ok) return { ok: false, status: 400, message: saved.message };
    const asset = { src: saved.src, width: width ?? 1, height: height ?? 1 };
    return { ok: true, exhibit: { ...base, ...fields, kind: 'sculpture', asset } };
  }

  return INVALID;
}
