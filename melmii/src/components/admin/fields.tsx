'use client';
import type { ReactNode } from 'react';

const INPUT = 'w-full rounded-xl border border-ivory/12 bg-ink/60 px-3 py-2 text-sm text-ivory outline-none focus:border-gold/70';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isRequired?: boolean;
  isMultiline?: boolean;
  maxLength: number;
}

export function TextInput({ label, value, onChange, isRequired = false, isMultiline = false, maxLength }: TextInputProps) {
  return (
    <Field label={isRequired ? `${label} *` : label}>
      {isMultiline ? (
        <textarea className={`${INPUT} min-h-24 resize-y`} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={INPUT} value={value} required={isRequired} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  onCommit?: () => void;
}

/** Range slider with its value; `onCommit` fires when the user lets go. */
export function Slider({ label, value, min, max, step, unit, onChange, onCommit }: SliderProps) {
  return (
    <Field label={`${label} · ${value.toFixed(step < 1 ? 2 : 0)} ${unit}`}>
      <input
        type="range"
        className="w-full accent-[#c3a067]"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        onPointerUp={onCommit}
        onKeyUp={onCommit}
      />
    </Field>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <Field label={label}>
      <select className={INPUT} value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export interface InfoValues {
  title: string;
  artist: string;
  year: string;
  description: string;
}

export const EMPTY_INFO: InfoValues = { title: '', artist: '', year: '', description: '' };

/** Title, artist, year and description: shared by every exhibit form. */
export function InfoFields({ values, onChange }: { values: InfoValues; onChange: (values: InfoValues) => void }) {
  const set = (key: keyof InfoValues) => (value: string) => onChange({ ...values, [key]: value });
  return (
    <div className="grid gap-3">
      <TextInput label="Нэр" value={values.title} onChange={set('title')} isRequired maxLength={120} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Зохиогч" value={values.artist} onChange={set('artist')} isRequired maxLength={120} />
        <TextInput label="Он" value={values.year} onChange={set('year')} maxLength={40} />
      </div>
      <TextInput label="Тайлбар" value={values.description} onChange={set('description')} isMultiline maxLength={2000} />
    </div>
  );
}

export function FormMessage({ message, tone }: { message: string | null; tone: 'error' | 'success' }) {
  if (!message) return null;
  return <p className={`text-sm ${tone === 'error' ? 'text-ember' : 'text-gold'}`}>{message}</p>;
}

export const PRIMARY_BUTTON = 'rounded-full bg-ivory px-5 py-2.5 text-sm text-ink transition hover:bg-ivory/90 disabled:opacity-50';
export const QUIET_BUTTON = 'rounded-full bg-ivory/10 px-4 py-2 text-sm text-ivory transition hover:bg-ivory/20 disabled:opacity-50';
