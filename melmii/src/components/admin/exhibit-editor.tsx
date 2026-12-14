'use client';
import { useState } from 'react';
import type { ExhibitPatchInput } from '@/lib/exhibition/schema';
import { FLOOR_REACH, HALF_ARC, HALL_RADIUS, type Exhibit, type Wall } from '@/lib/exhibition/types';
import { FormMessage, InfoFields, PRIMARY_BUTTON, QUIET_BUTTON, Select, Slider, type InfoValues } from './fields';
import type { ActionResult } from './use-admin';

interface ExhibitEditorProps {
  exhibit: Exhibit;
  onPreview: (change: Partial<Exhibit>) => void;
  onSave: (patch: ExhibitPatchInput) => Promise<ActionResult>;
  onDelete: () => Promise<ActionResult>;
}

const infoOf = (exhibit: Exhibit): InfoValues => ({
  title: exhibit.title,
  artist: exhibit.artist,
  year: exhibit.year ?? '',
  description: exhibit.description ?? '',
});

/** Edit the selected exhibit: text, placement sliders (saved on release), hide or delete. */
export function ExhibitEditor({ exhibit, onPreview, onSave, onDelete }: ExhibitEditorProps) {
  const [info, setInfo] = useState<InfoValues>(() => infoOf(exhibit));
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'success' } | null>(null);

  const save = async (patch: ExhibitPatchInput, success?: string) => {
    const result = await onSave(patch);
    setMessage(result.ok ? (success ? { text: success, tone: 'success' } : null) : { text: result.message, tone: 'error' });
  };
  const savePlacement = () =>
    exhibit.kind === 'painting'
      ? save({ wall: exhibit.wall, along: exhibit.along, elevation: exhibit.elevation, size: exhibit.size })
      : save({ x: exhibit.x, along: exhibit.along, rotation: exhibit.rotation, scale: exhibit.scale });

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">{exhibit.kind === 'painting' ? 'Уран зураг' : 'Баримал'}{exhibit.isBuiltIn ? ' · үндсэн цуглуулга' : ''}</p>
        <label className="flex items-center gap-2 text-sm text-ivory/75">
          <input type="checkbox" checked={exhibit.isHidden} onChange={(event) => save({ isHidden: event.target.checked })} className="accent-[#c3a067]" />
          Нуух
        </label>
      </div>

      <InfoFields values={info} onChange={setInfo} />
      <button type="button" className={QUIET_BUTTON} onClick={() => save({ ...info }, 'Мэдээлэл хадгалагдлаа.')}>
        Мэдээлэл хадгалах
      </button>

      {exhibit.kind === 'painting' ? (
        <>
          <Select<Wall>
            label="Хана (орцноос харахад)"
            value={exhibit.wall}
            options={[{ value: 'left', label: 'Зүүн тал' }, { value: 'right', label: 'Баруун тал' }]}
            onChange={(wall) => {
              onPreview({ wall });
              void save({ wall });
            }}
          />
          <Slider label="Орцноос хана дагуу" value={exhibit.along} min={1.5} max={HALF_ARC} step={0.1} unit="м" onChange={(along) => onPreview({ along })} onCommit={savePlacement} />
          <Slider label="Төвийн өндөр" value={exhibit.elevation} min={0.8} max={5.4} step={0.05} unit="м" onChange={(elevation) => onPreview({ elevation })} onCommit={savePlacement} />
          <Slider label="Зургийн өндөр" value={exhibit.size} min={0.3} max={4} step={0.05} unit="м" onChange={(size) => onPreview({ size })} onCommit={savePlacement} />
        </>
      ) : (
        <>
          <Slider label="Зүүн (−) / баруун (+) тийш" value={exhibit.x} min={-FLOOR_REACH} max={FLOOR_REACH} step={0.1} unit="м" onChange={(x) => onPreview({ x })} onCommit={savePlacement} />
          <Slider label="Орцноос (танхимын төв 12 м)" value={exhibit.along} min={HALL_RADIUS - FLOOR_REACH} max={HALL_RADIUS + FLOOR_REACH} step={0.1} unit="м" onChange={(along) => onPreview({ along })} onCommit={savePlacement} />
          <Slider label="Эргэлт" value={exhibit.rotation} min={-180} max={180} step={5} unit="°" onChange={(rotation) => onPreview({ rotation })} onCommit={savePlacement} />
          <Slider label="Хэмжээ" value={exhibit.scale} min={0.3} max={3} step={0.05} unit="×" onChange={(scale) => onPreview({ scale })} onCommit={savePlacement} />
        </>
      )}

      <FormMessage message={message?.text ?? null} tone={message?.tone ?? 'error'} />

      {!exhibit.isBuiltIn &&
        (isConfirmingDelete ? (
          <div className="flex items-center gap-2 rounded-2xl bg-ember/10 p-3 text-sm text-ivory">
            <span className="flex-1">Бүрмөсөн устгах уу? Буцаах боломжгүй.</span>
            <button type="button" className={QUIET_BUTTON} onClick={() => setIsConfirmingDelete(false)}>
              Үгүй
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={async () => {
                const result = await onDelete();
                if (!result.ok) setMessage({ text: result.message, tone: 'error' });
              }}
            >
              Устгах
            </button>
          </div>
        ) : (
          <button type="button" className={`${QUIET_BUTTON} text-ember`} onClick={() => setIsConfirmingDelete(true)}>
            Устгах
          </button>
        ))}
    </div>
  );
}
