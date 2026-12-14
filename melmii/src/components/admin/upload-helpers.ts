'use client';

/** Pixel size of a chosen image, so the hall can frame it at the right proportions. */
export async function measureImage(file: File): Promise<{ width: number; height: number } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return null;
  }
}

/** Multipart body the admin API expects: `kind`, the fields as JSON, and the file. */
export function exhibitFormData(kind: 'painting' | 'sculpture', data: object, file: File | null): FormData {
  const form = new FormData();
  form.set('kind', kind);
  form.set('data', JSON.stringify(data));
  if (file) form.set('file', file);
  return form;
}

/** Puts a new work a few metres past the last one on that side (up to `max`), so nothing overlaps by default. */
export function nextFreeAlong(alongs: number[], max: number): number {
  if (alongs.length === 0) return Math.min(6, max);
  return Math.min(max, Math.round(Math.max(...alongs) + 4));
}
