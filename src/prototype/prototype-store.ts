import { create } from 'zustand';
import type { RepositoryDocument } from './RepositoryViews';

export type Failure = 'upload' | 'extract';

interface PrototypeState {
  /** The next mocked API call of each kind fails, to show the error branches (6b, 4b, 5b). */
  failNext: Record<Failure, boolean>;
  setFailNext: (failure: Failure, value: boolean) => void;
  consumeFailure: (failure: Failure) => boolean;
  /** Document Repository: files "uploaded" in this session, and which sample kind to add. */
  uploads: RepositoryDocument[];
  sampleDocx: boolean;
  addUploads: (documents: RepositoryDocument[]) => void;
  resetRepository: () => void;
  setSampleDocx: (sampleDocx: boolean) => void;
}

export const usePrototypeStore = create<PrototypeState>((set, get) => ({
  failNext: { upload: false, extract: false },
  uploads: [],
  sampleDocx: false,
  addUploads: (documents) =>
    set((state) => {
      const names = new Set(documents.map((doc) => doc.name));
      return { uploads: [...documents, ...state.uploads.filter((doc) => !names.has(doc.name))] };
    }),
  resetRepository: () => set({ uploads: [] }),
  setSampleDocx: (sampleDocx) => set({ sampleDocx }),
  setFailNext: (failure, value) =>
    set((state) => ({ failNext: { ...state.failNext, [failure]: value } })),
  consumeFailure: (failure) => {
    if (!get().failNext[failure]) return false;
    get().setFailNext(failure, false);
    return true;
  },
}));
