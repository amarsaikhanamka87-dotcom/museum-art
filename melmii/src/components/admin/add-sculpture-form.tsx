'use client';
import { useState, type FormEvent } from 'react';
import { FLOOR_REACH, HALL_RADIUS, type Exhibit, type SculptureForm } from '@/lib/exhibition/types';
import { EMPTY_INFO, FormMessage, InfoFields, PRIMARY_BUTTON, Select, Slider, type InfoValues } from './fields';
import type { ActionResult } from './use-admin';
import { exhibitFormData, measureImage, nextFreeAlong } from './upload-helpers';

interface AddSculptureFormProps {
  exhibits: Exhibit[];
  onCreate: (form: FormData) => Promise<ActionResult & { id?: string }>;
  onCreated: (id: string) => void;
}

const FORMS: { value: SculptureForm; label: string }[] = [
  { value: 'model', label: '3D загвар (.glb файл)' },
  { value: 'cutout', label: 'Тунгалаг дэвсгэртэй PNG зураг' },
  { value: 'stupa', label: 'Алтан суврага (бэлэн)' },
  { value: 'urn', label: 'Хүрэл ваар (бэлэн)' },
];

/** Add a sculpture: an uploaded .glb model or PNG cut-out, or one of the built-in forms. */
export function AddSculptureForm({ exhibits, onCreate, onCreated }: AddSculptureFormProps) {
  const [info, setInfo] = useState<InfoValues>(EMPTY_INFO);
  const [form, setForm] = useState<SculptureForm>('model');
  const [file, setFile] = useState<File | null>(null);
  const [x, setX] = useState(-3.8);
  const [along, setAlong] = useState(() => nextFreeAlong(exhibits.filter((item) => item.kind === 'sculpture').map((item) => item.along), HALL_RADIUS + FLOOR_REACH));
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'success' } | null>(null);
  const needsFile = form === 'model' || form === 'cutout';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (needsFile && !file) return setMessage({ text: form === 'model' ? '.glb загвараа сонгоно уу.' : 'PNG зургаа сонгоно уу.', tone: 'error' });
    const dimensions = form === 'cutout' && file ? await measureImage(file) : null;
    if (form === 'cutout' && !dimensions) return setMessage({ text: 'Зургийг уншиж чадсангүй. PNG файл сонгоно уу.', tone: 'error' });

    setIsSaving(true);
    const data = { ...info, form, x, along, rotation, scale, ...(dimensions ?? {}) };
    const result = await onCreate(exhibitFormData('sculpture', data, needsFile ? file : null));
    setIsSaving(false);
    if (!result.ok) return setMessage({ text: result.message, tone: 'error' });
    setMessage({ text: 'Баримал танхимд байрлалаа.', tone: 'success' });
    setInfo(EMPTY_INFO);
    setFile(null);
    setAlong(along + 4);
    if (result.id) onCreated(result.id);
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Select label="Төрөл" value={form} options={FORMS} onChange={setForm} />
      {needsFile && (
        <label className="block cursor-pointer rounded-2xl border border-dashed border-ivory/20 p-4 text-sm text-ivory/70 hover:border-gold/60">
          {file ? file.name : form === 'model' ? '.glb 3D загвар сонгох (40 МБ хүртэл)' : 'Тунгалаг дэвсгэртэй PNG сонгох (15 МБ хүртэл)'}
          <input
            type="file"
            accept={form === 'model' ? '.glb,model/gltf-binary' : 'image/png'}
            className="sr-only"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
      )}

      <InfoFields values={info} onChange={setInfo} />

      <Slider label="Зүүн (−) / баруун (+) тийш" value={x} min={-FLOOR_REACH} max={FLOOR_REACH} step={0.1} unit="м" onChange={setX} />
      <Slider label="Орцноос (танхимын төв 12 м)" value={along} min={HALL_RADIUS - FLOOR_REACH} max={HALL_RADIUS + FLOOR_REACH} step={0.1} unit="м" onChange={setAlong} />
      <Slider label="Эргэлт" value={rotation} min={-180} max={180} step={5} unit="°" onChange={setRotation} />
      <Slider label="Хэмжээ" value={scale} min={0.3} max={3} step={0.05} unit="×" onChange={setScale} />

      <FormMessage message={message?.text ?? null} tone={message?.tone ?? 'error'} />
      <button type="submit" disabled={isSaving} className={PRIMARY_BUTTON}>
        {isSaving ? 'Хадгалж байна…' : 'Баримал байрлуулах'}
      </button>
    </form>
  );
}
