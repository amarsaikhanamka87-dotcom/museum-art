'use client';
import { useState, type FormEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import { HALF_ARC, type Exhibit, type Wall } from '@/lib/exhibition/types';
import { EMPTY_INFO, FormMessage, InfoFields, PRIMARY_BUTTON, Select, Slider, type InfoValues } from './fields';
import type { ActionResult } from './use-admin';
import { exhibitFormData, measureImage, nextFreeAlong } from './upload-helpers';

interface AddPaintingFormProps {
  exhibits: Exhibit[];
  onCreate: (form: FormData) => Promise<ActionResult & { id?: string }>;
  onCreated: (id: string) => void;
}

/** Upload a picture and hang it: wall, distance from the entrance, height and size. */
export function AddPaintingForm({ exhibits, onCreate, onCreated }: AddPaintingFormProps) {
  const [info, setInfo] = useState<InfoValues>(EMPTY_INFO);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [wall, setWall] = useState<Wall>('left');
  const [along, setAlong] = useState(() => nextFreeAlong(exhibits.filter((item) => item.kind === 'painting' && item.wall === 'left').map((item) => item.along), HALF_ARC));
  const [elevation, setElevation] = useState(2.6);
  const [size, setSize] = useState(1.8);
  const [isPhoto, setIsPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'success' } | null>(null);

  const chooseFile = (chosen: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(chosen);
    setPreviewUrl(chosen ? URL.createObjectURL(chosen) : null);
    if (chosen && !info.title) setInfo({ ...info, title: chosen.name.replace(/\.[^.]+$/, '') });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) return setMessage({ text: 'Зургийн файлаа сонгоно уу.', tone: 'error' });
    const dimensions = await measureImage(file);
    if (!dimensions) return setMessage({ text: 'Зургийг уншиж чадсангүй. JPG, PNG эсвэл WEBP файл сонгоно уу.', tone: 'error' });

    setIsSaving(true);
    const data = { ...info, wall, along, elevation, size, isPhoto, ...dimensions };
    const result = await onCreate(exhibitFormData('painting', data, file));
    setIsSaving(false);
    if (!result.ok) return setMessage({ text: result.message, tone: 'error' });
    setMessage({ text: 'Зураг танхимд өлгөгдлөө.', tone: 'success' });
    setInfo(EMPTY_INFO);
    chooseFile(null);
    setAlong(along + 4);
    if (result.id) onCreated(result.id);
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-ivory/20 p-4 hover:border-gold/60">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of a file not yet uploaded
          <img src={previewUrl} alt="" className="h-20 w-20 rounded-lg object-cover" />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-lg bg-ivory/5 text-ivory/50">
            <ImagePlus size={26} />
          </span>
        )}
        <span className="text-sm text-ivory/70">{file ? file.name : 'Зураг сонгох (JPG, PNG, WEBP · 15 МБ хүртэл)'}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} />
      </label>

      <InfoFields values={info} onChange={setInfo} />

      <div className="grid grid-cols-2 gap-3">
        <Select label="Хана (орцноос харахад)" value={wall} onChange={setWall} options={[{ value: 'left', label: 'Зүүн тал' }, { value: 'right', label: 'Баруун тал' }]} />
        <label className="flex items-end gap-2 pb-2 text-sm text-ivory/75">
          <input type="checkbox" checked={isPhoto} onChange={(event) => setIsPhoto(event.target.checked)} className="accent-[#c3a067]" />
          Гэрэл зураг (хар жааз)
        </label>
      </div>
      <Slider label="Орцноос хана дагуу" value={along} min={1.5} max={HALF_ARC} step={0.1} unit="м" onChange={setAlong} />
      <Slider label="Төвийн өндөр" value={elevation} min={0.8} max={5.4} step={0.05} unit="м" onChange={setElevation} />
      <Slider label="Зургийн өндөр" value={size} min={0.3} max={4} step={0.05} unit="м" onChange={setSize} />

      <FormMessage message={message?.text ?? null} tone={message?.tone ?? 'error'} />
      <button type="submit" disabled={isSaving} className={PRIMARY_BUTTON}>
        {isSaving ? 'Хадгалж байна…' : 'Танхимд өлгөх'}
      </button>
    </form>
  );
}
