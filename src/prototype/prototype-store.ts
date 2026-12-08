import { create } from 'zustand';

export type Failure = 'upload' | 'extract' | 'vaultUpload';

interface PrototypeState {
  /** The next mocked API call of each kind fails, to show the error branches (6b, 4b, 5b). */
  failNext: Record<Failure, boolean>;
  setFailNext: (failure: Failure, value: boolean) => void;
  consumeFailure: (failure: Failure) => boolean;
}

export const usePrototypeStore = create<PrototypeState>((set, get) => ({
  failNext: { upload: false, extract: false, vaultUpload: false },
  setFailNext: (failure, value) =>
    set((state) => ({ failNext: { ...state.failNext, [failure]: value } })),
  consumeFailure: (failure) => {
    if (!get().failNext[failure]) return false;
    get().setFailNext(failure, false);
    return true;
  },
}));
