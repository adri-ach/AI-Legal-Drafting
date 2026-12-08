import { create } from 'zustand';
import { useHeaderStore } from '@/stores/header-store';
import { seedItems } from './fixtures';

/**
 * In-memory stand-in for document-repository's documents API. Field names follow its
 * `Document` entity; a folder is an item with `is_folder`. Everything resets on reload.
 */
export interface VaultItem {
  id: string;
  name: string;
  /** `null` = My Documents (root). */
  parent_id: string | null;
  is_folder: boolean;
  file_size: number;
  /** Set for files uploaded in this session; seeded files preview a sample instead. */
  file?: Blob;
  version_count: number;
  sign_status?: 'IN_PROGRESS_SIGNING' | 'SIGNED';
  stamp_status?: 'IN_PROGRESS' | 'STAMPED';
  /** Shared into this repository by a partner: read-only, as in the app. */
  is_shared?: boolean;
  /** Partner ids this item has been shared with. */
  shared_with: string[];
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
}

interface VaultState {
  items: VaultItem[];
  toast: string | null;
  notify: (message: string | null) => void;
  seed: () => void;
  clear: () => void;
  addFile: (file: File, parentId: string | null) => void;
  /** Adds `file` as a new version of an existing document. */
  replaceFile: (id: string, file: File) => void;
  updateDocument: (id: string, changes: { name: string; file?: File }) => void;
  createFolder: (name: string, parentId: string | null) => string;
  renameFolder: (id: string, name: string) => void;
  move: (ids: string[], parentId: string | null) => void;
  /** Removes the items and everything inside removed folders. */
  remove: (ids: string[]) => void;
  share: (id: string, partnerId: string) => void;
  revoke: (id: string, partnerId: string) => void;
}

let sequence = 0;
const newId = () => `v-${Date.now().toString(36)}-${++sequence}`;
const me = () => useHeaderStore.getState().user?.email ?? '';
const stamp = () => ({ updated_by: me(), updated_at: new Date().toISOString() });

/** "Report.pdf" → "Report (1).pdf" while the folder already has that name. */
export function freeName(items: VaultItem[], name: string, parentId: string | null) {
  const taken = new Set(items.filter((i) => i.parent_id === parentId).map((i) => i.name));
  const dot = name.lastIndexOf('.');
  const [base, extension] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
  let candidate = name;
  for (let n = 1; taken.has(candidate); n += 1) candidate = `${base} (${n})${extension}`;
  return candidate;
}

/** The ids plus every descendant of the folders among them. */
export function withDescendants(items: VaultItem[], ids: string[]): Set<string> {
  const all = new Set(ids);
  let size = 0;
  while (size !== all.size) {
    size = all.size;
    for (const item of items) if (item.parent_id && all.has(item.parent_id)) all.add(item.id);
  }
  return all;
}

export const useVaultStore = create<VaultState>((set) => {
  const patch = (id: string, change: (item: VaultItem) => Partial<VaultItem>) =>
    set((s) => ({
      items: s.items.map((item) => (item.id === id ? { ...item, ...change(item) } : item)),
    }));

  const build = (fields:Pick<VaultItem, 'name' | 'parent_id' | 'is_folder'>): VaultItem => ({
    id: newId(),
    file_size: 0,
    version_count: 1,
    shared_with: [],
    created_by: me(),
    created_at: new Date().toISOString(),
    ...stamp(),
    ...fields,
  });

  return {
    items: [],
    toast: null,
    notify: (toast) => set({ toast }),
    seed: () => set({ items: seedItems() }),
    clear: () => set({ items: [] }),
    addFile: (file, parentId) =>
      set((s) => {
        // The destination may have been removed while the file was uploading.
        const parent = s.items.some((i) => i.id === parentId) ? parentId : null;
        const name = freeName(s.items, file.name, parent);
        const item = build({ name, parent_id: parent, is_folder: false });
        return { items: [...s.items, { ...item, file, file_size: file.size }] };
      }),
    replaceFile: (id, file) =>
      patch(id, (item) => ({
        file,
        file_size: file.size,
        version_count: item.version_count + 1,
        ...stamp(),
      })),
    updateDocument: (id, { name, file }) =>
      patch(id, (item) => ({
        name,
        ...(file ? { file, file_size: file.size, version_count: item.version_count + 1 } : {}),
        ...stamp(),
      })),
    createFolder: (name, parentId) => {
      const folder = build({ name, parent_id: parentId, is_folder: true });
      set((s) => ({ items: [...s.items, folder] }));
      return folder.id;
    },
    renameFolder: (id, name) => patch(id, () => ({ name, ...stamp() })),
    move: (ids, parentId) =>
      set((s) => ({
        items: s.items.map((item) =>
          ids.includes(item.id) ? { ...item, parent_id: parentId, ...stamp() } : item,
        ),
      })),
    remove: (ids) =>
      set((s) => {
        const gone = withDescendants(s.items, ids);
        return { items: s.items.filter((item) => !gone.has(item.id)) };
      }),
    share: (id, partnerId) =>
      patch(id, (item) => ({
        shared_with: item.shared_with.includes(partnerId)
          ? item.shared_with
          : [...item.shared_with, partnerId],
      })),
    revoke: (id, partnerId) =>
      patch(id, (item) => ({ shared_with: item.shared_with.filter((p) => p !== partnerId) })),
  };
});
