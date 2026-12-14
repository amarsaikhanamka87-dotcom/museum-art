import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Realtime: any new bid or closed lot triggers a fresh server snapshot.
 * Returns a no-op unsubscribe when Supabase is not configured (demo mode polls instead).
 */
export function subscribeToRealtime(onChange: () => void): () => void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return () => {};

  const client = createClient(url, anonKey);
  const channel = client
    .channel('melmii-auction')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bids' }, onChange)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'lots' }, onChange)
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
