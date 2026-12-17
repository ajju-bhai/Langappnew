/**
 * Sync seam: a future Supabase adapter implements `SyncAdapter`.
 * The reducer records every mutation in an outbox so nothing is lost while offline.
 */
export type OutboxOp =
  | 'profile.upsert'
  | 'profile.delete'
  | 'progress.lesson'
  | 'progress.sticker'
  | 'progress.placement'
  | 'progress.testout'
  | 'progress.reset'
  | 'progress.spelling'
  | 'progress.practice'
  | 'progress.chest'
  | 'profile.merge'
  | 'writing.submit'
  | 'profile.prefs'
  | 'srs.review';

export interface OutboxItem {
  id: string;
  profileId: string;
  op: OutboxOp;
  payload: unknown;
  /** UTC ms. */
  createdAt: number;
  attempts: number;
}

export interface SyncAdapter {
  /** Push a batch of items; resolve with the ids that were accepted by the server. */
  push(items: OutboxItem[]): Promise<{ acceptedIds: string[] }>;
  /** Pull remote changes since a cursor (opaque to the app). */
  pull(cursor: string | null): Promise<{ cursor: string | null; items: OutboxItem[] }>;
}

export class NoopSyncAdapter implements SyncAdapter {
  async push(items: OutboxItem[]): Promise<{ acceptedIds: string[] }> {
    // Local-only mode: pretend everything was accepted so the outbox does not grow forever.
    return { acceptedIds: items.map((i) => i.id) };
  }
  async pull(cursor: string | null): Promise<{ cursor: string | null; items: OutboxItem[] }> {
    return { cursor, items: [] };
  }
}

export const MAX_OUTBOX = 500;

export function enqueue(outbox: readonly OutboxItem[], item: Omit<OutboxItem, 'id' | 'attempts'>): OutboxItem[] {
  const id = `${item.createdAt}-${outbox.length}-${item.op}`;
  const next = [...outbox, { ...item, id, attempts: 0 }];
  return next.length > MAX_OUTBOX ? next.slice(next.length - MAX_OUTBOX) : next;
}

export function ackOutbox(outbox: readonly OutboxItem[], acceptedIds: readonly string[]): OutboxItem[] {
  const ok = new Set(acceptedIds);
  return outbox.filter((i) => !ok.has(i.id));
}
