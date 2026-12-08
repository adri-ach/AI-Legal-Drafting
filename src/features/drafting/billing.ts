import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  useBillingMockStore,
  useIsRealCase,
  type BillingSetupRequirement,
} from '@business-control-ui/document-actions';

/**
 * Mock e-Meterai quota. Kept in localStorage so the Global Settings tab and the stamp page
 * share it. Billing info (method + NPWP) follows document-actions' billing mock store:
 * with every switch off the real case applies and billing passes.
 */
interface QuotaState {
  credits: number;
  topUp: (quantity: number) => void;
  consume: (count: number) => void;
}

export const QUOTA_STORAGE_KEY = 'bu7design-v2-emeterai';
/** Written by the Global Settings tab when billing info is saved; the stamp page listens. */
export const BILLING_SAVED_KEY = 'bu7design-v2-billing-saved';

export const useQuotaStore = create<QuotaState>()(
  persist(
    (set) => ({
      credits: 2,
      topUp: (quantity) => {
        // A real top-up means the mock "credit is 0" switch no longer applies.
        useBillingMockStore.getState().setZeroCredits(false);
        set((state) => ({ credits: state.credits + quantity }));
      },
      consume: (count) => set((state) => ({ credits: Math.max(0, state.credits - count) })),
    }),
    {
      name: QUOTA_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ credits: state.credits }),
    },
  ),
);

/** Mock AI-token balance: generating a draft from the questionnaire costs 1 token. */
interface AiTokenState {
  tokens: number;
  /** The generation that just finished, for the editor's "Your Draft is ready" alert. Not persisted. */
  lastGeneration: { draftId: string; used: number } | null;
  /** Charges a generation and remembers it for the editor. */
  charge: (draftId: string, used: number) => void;
  clearLastGeneration: () => void;
}

/** Mock cost of one questionnaire generation; the real count comes from the backend later. */
export const GENERATION_COST = 1;

export const AI_TOKEN_STORAGE_KEY = 'bu7design-v2-ai-tokens';

export const useAiTokenStore = create<AiTokenState>()(
  persist(
    (set) => ({
      tokens: 10,
      lastGeneration: null,
      charge: (draftId, used) =>
        set((state) => ({
          tokens: Math.max(0, state.tokens - used),
          lastGeneration: { draftId, used },
        })),
      clearLastGeneration: () => set({ lastGeneration: null }),
    }),
    {
      name: AI_TOKEN_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tokens: state.tokens }),
    },
  ),
);

/** "Check billing info and stamp quota": what is missing, and the credits left. */
export function useEmeteraiStatus(): {
  requirement: BillingSetupRequirement | null;
  credits: number;
} {
  const realCase = useIsRealCase('estamp');
  const mock = useBillingMockStore();
  const storedCredits = useQuotaStore((s) => s.credits);
  const hasBillingMethod = realCase || mock.hasBillingMethod;
  const hasNpwp = realCase || mock.hasNpwp;
  return {
    requirement: !hasBillingMethod ? 'billing' : !hasNpwp ? 'npwp' : null,
    credits: mock.zeroCredits ? 0 : storedCredits,
  };
}

/** Picks up billing info saved and credits bought in another tab (Global Settings). */
export function useCrossTabBilling() {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BILLING_SAVED_KEY) {
        useBillingMockStore.setState({ hasBillingMethod: true, hasNpwp: true });
      }
      if (event.key === QUOTA_STORAGE_KEY) void useQuotaStore.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}

/** "Check again": picks up billing info the Global Settings tab saved after `since`. */
export function billingSavedSince(since: string) {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(BILLING_SAVED_KEY);
  } catch {
    return;
  }
  if (saved && saved >= since) {
    useBillingMockStore.setState({ hasBillingMethod: true, hasNpwp: true });
  }
}

/** Global Settings: save billing info here and in any open stamp page. */
export function saveBillingInfo() {
  useBillingMockStore.setState({ hasBillingMethod: true, hasNpwp: true });
  try {
    localStorage.setItem(BILLING_SAVED_KEY, new Date().toISOString());
  } catch {
    // Storage blocked: the stamp page's "Check again" still re-reads this tab's state.
  }
}
