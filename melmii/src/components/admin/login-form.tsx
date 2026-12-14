'use client';
import { useState, type FormEvent } from 'react';
import { FormMessage, PRIMARY_BUTTON } from './fields';
import type { ActionResult } from './use-admin';

/** Password sign-in for the admin (ADMIN_PASSWORD on the server). */
export function LoginForm({ onLogin }: { onLogin: (password: string) => Promise<ActionResult> }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsBusy(true);
    const result = await onLogin(password);
    setIsBusy(false);
    if (!result.ok) setError(result.message);
  };

  return (
    <form onSubmit={submit} className="glass mx-auto grid w-full max-w-sm gap-4 rounded-[1.5rem] p-6">
      <h1 className="font-display text-3xl text-ivory">Админ</h1>
      <input
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Нууц үг"
        className="rounded-xl border border-ivory/12 bg-ink/60 px-3 py-2.5 text-ivory outline-none focus:border-gold/70"
      />
      <FormMessage message={error} tone="error" />
      <button type="submit" disabled={isBusy || !password} className={PRIMARY_BUTTON}>
        {isBusy ? 'Шалгаж байна…' : 'Нэвтрэх'}
      </button>
    </form>
  );
}
