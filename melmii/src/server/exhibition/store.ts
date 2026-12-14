import 'server-only';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ExhibitionLayout } from '@/lib/exhibition/types';
import { defaultExhibits } from './defaults';

/**
 * Exhibition layout kept as one JSON file on the server's disk (`data/exhibition.json`).
 * Good for a single server and local development; a hosted deployment needs a database
 * and object storage instead (for example Supabase tables and Storage).
 */
export const DATA_DIR = path.join(process.cwd(), 'data');
const LAYOUT_FILE = path.join(DATA_DIR, 'exhibition.json');

function isNotFound(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

export async function readLayout(): Promise<ExhibitionLayout> {
  try {
    const raw = await readFile(LAYOUT_FILE, 'utf8');
    return JSON.parse(raw) as ExhibitionLayout;
  } catch (error) {
    if (isNotFound(error)) return { exhibits: defaultExhibits(), updatedAt: new Date(0).toISOString() };
    throw error;
  }
}

async function writeLayout(layout: ExhibitionLayout): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const temporary = `${LAYOUT_FILE}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(layout, null, 2), 'utf8');
  await rename(temporary, LAYOUT_FILE);
}

let queue: Promise<unknown> = Promise.resolve();

/** Read-modify-write, one change at a time, so two admin saves never overwrite each other. */
export function updateLayout<T>(change: (layout: ExhibitionLayout) => { layout: ExhibitionLayout; result: T }): Promise<T> {
  const run = queue.then(async () => {
    const current = await readLayout();
    const { layout, result } = change(current);
    await writeLayout({ ...layout, updatedAt: new Date().toISOString() });
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}
