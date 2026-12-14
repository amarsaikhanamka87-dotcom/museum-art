'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Exhibit } from '@/lib/exhibition/types';
import { AddPaintingForm } from './add-painting-form';
import { AddSculptureForm } from './add-sculpture-form';
import { ExhibitEditor } from './exhibit-editor';
import { QUIET_BUTTON } from './fields';
import { FloorPlan } from './floor-plan';
import { LoginForm } from './login-form';
import { useAdmin } from './use-admin';

type Panel = 'edit' | 'painting' | 'sculpture';

const TABS: { id: Panel; label: string }[] = [
  { id: 'painting', label: 'Зураг нэмэх' },
  { id: 'sculpture', label: 'Баримал нэмэх' },
  { id: 'edit', label: 'Засах' },
];

function placementOf(exhibit: Exhibit) {
  return exhibit.kind === 'painting' ? { wall: exhibit.wall, along: exhibit.along } : { x: exhibit.x, along: exhibit.along };
}

/** Admin for the exhibition: add pictures and sculptures, and place them on a plan of the hall. */
export function AdminClient() {
  const { session, exhibits, loadError, login, logout, create, update, remove, preview } = useAdmin();
  const [panel, setPanel] = useState<Panel>('painting');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = exhibits?.find((exhibit) => exhibit.id === selectedId) ?? null;

  if (loadError) return <p className="py-24 text-center text-ivory/70">{loadError}</p>;
  if (!session) return <p className="eyebrow animate-pulse py-24 text-center">Ачаалж байна</p>;
  if (session.mode === 'disabled') {
    return <p className="mx-auto max-w-md py-24 text-center text-ivory/70">Админ хэсэг идэвхгүй байна. Сервер дээр ADMIN_PASSWORD орчны хувьсагчийг тохируулна уу.</p>;
  }
  if (!session.isAdmin) return <div className="py-24"><LoginForm onLogin={login} /></div>;
  if (!exhibits) return <p className="eyebrow animate-pulse py-24 text-center">Танхимыг ачаалж байна</p>;

  const select = (id: string) => {
    setSelectedId(id);
    setPanel('edit');
  };

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Үзэсгэлэнгийн удирдлага</p>
          <h1 className="mt-2 font-display text-5xl text-ivory">Танхим</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/exhibition" className={`${QUIET_BUTTON} flex items-center gap-1.5`}>
            3D танхимд үзэх <ArrowUpRight size={15} />
          </Link>
          {session.mode === 'password' && (
            <button type="button" className={QUIET_BUTTON} onClick={logout}>
              Гарах
            </button>
          )}
        </div>
      </header>

      {session.mode === 'open-dev' && (
        <p className="rounded-2xl bg-gold/10 px-4 py-3 text-sm text-ivory/80">
          ADMIN_PASSWORD тохируулаагүй тул админ зөвхөн хөгжүүлэлтийн горимд (next dev) нууц үггүй нээлттэй байна.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
        <section className="grid content-start gap-4">
          <p className="text-sm text-ivory/60">
            Дугуй танхимыг дээрээс харсан төлөвлөгөө (орц доор, хоймор дээр). Зургийг ханыг тойруулан, баримлыг шалан дээр хаана ч чирж байрлуулна. Дарж сонгоод баруун талд засна.
          </p>
          <FloorPlan
            exhibits={exhibits}
            selectedId={selectedId}
            onSelect={select}
            onDrag={preview}
            onDrop={(exhibit) => void update(exhibit.id, placementOf(exhibit))}
          />
          <ul className="grid gap-1 text-sm">
            {exhibits.map((exhibit) => (
              <li key={exhibit.id}>
                <button
                  type="button"
                  onClick={() => select(exhibit.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-ivory/5 ${exhibit.id === selectedId ? 'bg-ivory/10' : ''}`}
                >
                  <span className={exhibit.isHidden ? 'text-ivory/40 line-through' : 'text-ivory'}>{exhibit.title}</span>
                  <span className="text-ivory/45">
                    {exhibit.kind === 'painting' ? (exhibit.wall === 'left' ? 'зүүн хана' : 'баруун хана') : 'баримал'} · {exhibit.along.toFixed(1)} м
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="glass h-fit rounded-[1.5rem] p-5 lg:sticky lg:top-24">
          <div className="mb-5 flex gap-1 rounded-full bg-ink/50 p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPanel(tab.id)}
                disabled={tab.id === 'edit' && !selected}
                className={`flex-1 rounded-full px-3 py-2 text-[0.8rem] transition disabled:opacity-30 ${panel === tab.id ? 'bg-ivory text-ink' : 'text-ivory/75 hover:bg-ivory/10'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {panel === 'painting' && <AddPaintingForm exhibits={exhibits} onCreate={create} onCreated={select} />}
          {panel === 'sculpture' && <AddSculptureForm exhibits={exhibits} onCreate={create} onCreated={select} />}
          {panel === 'edit' && selected && (
            <ExhibitEditor
              key={selected.id}
              exhibit={selected}
              onPreview={(change) => preview(selected.id, change)}
              onSave={(patch) => update(selected.id, patch)}
              onDelete={async () => {
                const result = await remove(selected.id);
                if (result.ok) {
                  setSelectedId(null);
                  setPanel('painting');
                }
                return result;
              }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
