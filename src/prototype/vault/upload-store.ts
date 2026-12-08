import { create } from 'zustand';
import { usePrototypeStore } from '../prototype-store';
import { useVaultStore } from './vault-store';

/**
 * document-repository's Drive-style upload queue (features/documents/upload-store.ts), with
 * the API calls replaced by the in-memory vault.
 */

export type UploadStatus = 'checking' | 'conflict' | 'queued' | 'uploading' | 'success' | 'failed';

export interface UploadItem {
  id: string;
  file: File;
  parentId: string | null;
  status: UploadStatus;
  /** Same-named document already in the target folder. */
  existingId?: string;
  /** The user chose to add this file as a new version of `existingId`. */
  replace?: boolean;
  /** 0–100 while uploading. */
  progress?: number;
  error?: string;
}

interface UploadState {
  items: UploadItem[];
  addFiles: (files: File[], parentId: string | null) => void;
  /** Answers the "already exists" question for every waiting file; `null` skips them. */
  resolveConflicts: (choice: 'replace' | 'keep' | null) => void;
  retry: (id: string) => void;
  dismiss: () => void;
}

const UPLOAD_MS = 1600;
const CHECK_MS = 150;

let isRunning = false;
let sequence = 0;

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const findExisting = (file: File, parentId: string | null) =>
  useVaultStore
    .getState()
    .items.find((doc) => !doc.is_folder && doc.name === file.name && doc.parent_id === parentId)?.id;

export const useUploadStore = create<UploadState>()((set, get) => {
  const patch = (id: string, changes: Partial<UploadItem>) =>
    set((s) => ({
      items: s.items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }));

  const send = async ({ file, parentId, existingId, replace }: UploadItem) => {
    await wait(UPLOAD_MS);
    if (usePrototypeStore.getState().consumeFailure('vaultUpload')) {
      throw new Error('Network error. Check your connection and try again.');
    }
    const vault = useVaultStore.getState();
    if (replace && existingId && vault.items.some((doc) => doc.id === existingId)) {
      vault.replaceFile(existingId, file);
      return;
    }
    vault.addFile(file, parentId);
  };

  /** Uploads queued files one at a time. */
  const run = async () => {
    if (isRunning) return;
    isRunning = true;
    let next = get().items.find((item) => item.status === 'queued');
    while (next) {
      const { id } = next;
      patch(id, { status: 'uploading', error: undefined, progress: 0 });
      // As in the app: ease towards 90% and finish when the "server" answers.
      let estimate = 0;
      const timer = setInterval(() => {
        estimate += (90 - estimate) * 0.08;
        patch(id, { progress: Math.round(estimate) });
      }, 200);
      try {
        await send(next);
        patch(id, { status: 'success', progress: 100 });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        patch(id, { status: 'failed', error: message });
      } finally {
        clearInterval(timer);
      }
      next = get().items.find((item) => item.status === 'queued');
    }
    isRunning = false;
  };

  return {
    items: [],

    addFiles: (files, parentId) => {
      const added: UploadItem[] = files.map((file) => ({
        id: `upload-${++sequence}`,
        file,
        parentId,
        status: 'checking',
      }));
      set((s) => {
        // Once everything before has finished, this is a new batch: count it from zero.
        const isBusy = s.items.some((i) => i.status !== 'success' && i.status !== 'failed');
        const kept = isBusy ? s.items : s.items.filter((i) => i.status !== 'success');
        return { items: [...kept, ...added] };
      });
      void wait(CHECK_MS).then(() => {
        for (const item of added) {
          const existingId = findExisting(item.file, parentId);
          patch(item.id, existingId ? { status: 'conflict', existingId } : { status: 'queued' });
        }
        void run();
      });
    },

    resolveConflicts: (choice) => {
      set((s) => ({
        items: s.items.flatMap((item): UploadItem[] => {
          if (item.status !== 'conflict') return [item];
          if (!choice) return [];
          return [{ ...item, status: 'queued', replace: choice === 'replace' }];
        }),
      }));
      void run();
    },

    retry: (id) => {
      patch(id, { status: 'queued', error: undefined });
      void run();
    },

    dismiss: () => set({ items: [] }),
  };
});
