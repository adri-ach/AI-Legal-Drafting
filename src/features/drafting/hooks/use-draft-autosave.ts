import { useCallback, useEffect, useRef } from 'react';
import { useDraftingStore } from '../store';

export const AUTOSAVE_INTERVAL_MS = 30_000;

interface DraftAutosaveOptions {
  enabled: boolean;
  /** Commits work the store has not received yet, such as a clause still being typed in. */
  flush?: () => void;
}

/**
 * Saves an open draft every 30 seconds, and when the page is hidden or the view closes. Stamps
 * `savedAt` only when the draft changed, so an idle draft keeps its time and its list position.
 * `saveNow` runs the same save on demand, for leaving the editor.
 */
export function useDraftAutosave(draftId: string, { enabled, flush }: DraftAutosaveOptions) {
  const flushRef = useRef(flush);
  flushRef.current = flush;
  const saveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let lastSaved = useDraftingStore.getState().drafts[draftId];

    const save = () => {
      flushRef.current?.();
      const store = useDraftingStore.getState();
      const current = store.drafts[draftId];
      if (!current || current === lastSaved) return;
      store.markSaved(draftId);
      lastSaved = useDraftingStore.getState().drafts[draftId];
    };
    const saveWhenHidden = () => {
      if (document.visibilityState === 'hidden') save();
    };

    saveRef.current = save;
    const timer = window.setInterval(save, AUTOSAVE_INTERVAL_MS);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', saveWhenHidden);
      save();
      saveRef.current = null;
    };
  }, [draftId, enabled]);

  const saveNow = useCallback(() => saveRef.current?.(), []);
  return { saveNow };
}
