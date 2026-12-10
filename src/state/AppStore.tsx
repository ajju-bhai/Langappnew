import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { appReducer, initialState, toPersisted, type AppAction, type AppState } from './reducer';
import { asyncStorageAdapter, STORAGE_KEY, type StorageAdapter } from './storage';
import { NoopSyncAdapter, type SyncAdapter } from './sync';

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppStoreContext = createContext<Ctx | null>(null);

interface Props {
  children: React.ReactNode;
  storage?: StorageAdapter;
  sync?: SyncAdapter;
}

const SAVE_DEBOUNCE_MS = 300;
const SYNC_INTERVAL_MS = 30_000;

export function AppStoreProvider({ children, storage = asyncStorageAdapter, sync }: Props) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const syncAdapter = useMemo(() => sync ?? new NoopSyncAdapter(), [sync]);

  // Hydrate once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Whatever is stored (v1 or v2) goes through the reducer's migration (see ./migrate.ts).
      let parsed: unknown = null;
      try {
        const raw = await storage.getItem(STORAGE_KEY);
        parsed = raw ? (JSON.parse(raw) as unknown) : null;
      } catch {
        parsed = null; // corrupt storage: start fresh rather than crash
      }
      if (!cancelled) dispatch({ type: 'hydrate', state: parsed });
    })();
    return () => {
      cancelled = true;
    };
  }, [storage]);

  // Persist (debounced) after hydration.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!state.hydrated) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      storage.setItem(STORAGE_KEY, JSON.stringify(toPersisted(state))).catch(() => undefined);
    }, SAVE_DEBOUNCE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [state, storage]);

  // Drain the outbox periodically (no-op adapter just acknowledges).
  const outboxRef = useRef(state.outbox);
  outboxRef.current = state.outbox;
  useEffect(() => {
    if (!state.hydrated) return;
    const id = setInterval(async () => {
      const items = outboxRef.current;
      if (items.length === 0) return;
      try {
        const { acceptedIds } = await syncAdapter.push(items);
        if (acceptedIds.length) dispatch({ type: 'ackOutbox', ids: acceptedIds });
      } catch {
        // offline: retry next tick
      }
    }, SYNC_INTERVAL_MS);
    return () => clearInterval(id);
  }, [state.hydrated, syncAdapter]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): Ctx {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return ctx;
}
