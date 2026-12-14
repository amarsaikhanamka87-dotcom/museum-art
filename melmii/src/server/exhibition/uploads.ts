import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA_DIR } from './store';

const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const MB = 1024 * 1024;

export type UploadKind = 'image' | 'model';

interface FileType {
  extension: string;
  contentType: string;
  /** First bytes of a genuine file of this type. */
  matches: (head: Uint8Array) => boolean;
}

const startsWith = (head: Uint8Array, bytes: number[], offset = 0) => bytes.every((byte, index) => head[offset + index] === byte);

const IMAGE_TYPES: FileType[] = [
  { extension: 'jpg', contentType: 'image/jpeg', matches: (head) => startsWith(head, [0xff, 0xd8, 0xff]) },
  { extension: 'png', contentType: 'image/png', matches: (head) => startsWith(head, [0x89, 0x50, 0x4e, 0x47]) },
  { extension: 'webp', contentType: 'image/webp', matches: (head) => startsWith(head, [0x52, 0x49, 0x46, 0x46]) && startsWith(head, [0x57, 0x45, 0x42, 0x50], 8) },
];
const MODEL_TYPES: FileType[] = [
  { extension: 'glb', contentType: 'model/gltf-binary', matches: (head) => startsWith(head, [0x67, 0x6c, 0x54, 0x46]) },
];

const LIMITS: Record<UploadKind, { types: FileType[]; maxBytes: number }> = {
  image: { types: IMAGE_TYPES, maxBytes: 15 * MB },
  model: { types: MODEL_TYPES, maxBytes: 40 * MB },
};

export type SaveResult = { ok: true; src: string } | { ok: false; message: string };

/** Checks size and real file type (magic bytes, not the name), then stores it under a random name. */
export async function saveUpload(file: File, kind: UploadKind): Promise<SaveResult> {
  const { types, maxBytes } = LIMITS[kind];
  if (file.size === 0) return { ok: false, message: 'Файл хоосон байна.' };
  if (file.size > maxBytes) return { ok: false, message: `Файл хэт том байна (дээд тал нь ${maxBytes / MB} МБ).` };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = types.find((candidate) => candidate.matches(bytes.subarray(0, 16)));
  if (!type) {
    return { ok: false, message: kind === 'image' ? 'Зөвхөн JPG, PNG, WEBP зураг оруулна уу.' : 'Зөвхөн .glb 3D загвар оруулна уу.' };
  }

  const name = `${randomUUID()}.${type.extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return { ok: true, src: `/api/uploads/${name}` };
}

const SAFE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|glb)$/;

/** Reads a stored upload by its generated name; anything else (paths, other files) is refused. */
export async function readUpload(name: string): Promise<{ body: Uint8Array<ArrayBuffer>; contentType: string } | null> {
  if (!SAFE_NAME.test(name)) return null;
  const extension = name.split('.').pop();
  const type = [...IMAGE_TYPES, ...MODEL_TYPES].find((candidate) => candidate.extension === extension);
  if (!type) return null;
  try {
    const stored = await readFile(path.join(UPLOAD_DIR, name));
    const body = new Uint8Array(stored.byteLength);
    body.set(stored);
    return { body, contentType: type.contentType };
  } catch {
    return null;
  }
}
