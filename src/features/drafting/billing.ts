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

/**
 * Mock AI-token balance: extracting a template's placeholders or generating a document spends
 * tokens; answering the questionnaire is free.
 */
interface AiTokenState {
  tokens: number;
  spend: (count: number) => void;
}

/** Mock cost of one AI action; the real count comes from the backend later. */
export const AI_ACTION_COST = 1;

export const AI_TOKEN_STORAGE_KEY = 'bu7design-v2-ai-tokens';
const AI_TOKEN_SESSION_KEY = 'bu7design-v2-ai-tokens-session';
const AI_TOKEN_INITIAL = 10;

declare const __SERVER_SESSION__: string;

export const useAiTokenStore = create<AiTokenState>()(
  persist(
    (set) => ({
      tokens: AI_TOKEN_INITIAL,
      spend: (count) => set((state) => ({ tokens: Math.max(0, state.tokens - count) })),
    }),
    {
      name: AI_TOKEN_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tokens: state.tokens }),
      // A restarted dev server is a fresh start: refill the balance once per server session.
      merge: (persisted, current) => {
        let isNewSession = true;
        try {
          isNewSession = localStorage.getItem(AI_TOKEN_SESSION_KEY) !== __SERVER_SESSION__;
          if (isNewSession) localStorage.setItem(AI_TOKEN_SESSION_KEY, __SERVER_SESSION__);
        } catch {
          /* storage unavailable: keep the default */
        }
        return isNewSession ? current : { ...current, ...(persisted as Partial<AiTokenState>) };
      },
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
