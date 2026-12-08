import { create } from 'zustand';

/**
 * MOCK — stands in for the global-settings billing status (billing method + NPWP)
 * until its endpoint is wired up, plus a way to preview the empty-credit cards and
 * the e-Sign step's KYC gate.
 * Flipped from the dev-only floating switchers: one for e-Meterai (credit, billing
 * method, NPWP) and one for e-Sign (KYC, credit).
 *
 * Per scope, with every switch off the real gate applies ("current real case");
 * each switch that is on overrides its part of it.
 */
export type MockScope = 'estamp' | 'esign';

interface BillingMockStore {
  /** Treat the e-Meterai balance as 0 regardless of the real quota. */
  zeroCredits: boolean;
  hasBillingMethod: boolean;
  hasNpwp: boolean;
  /** Treat the user's eKYC as unfinished (e-Sign gate 1). */
  kycUnverified: boolean;
  /** Treat the e-Sign balance as 0 (e-Sign gate 2). */
  zeroEsignCredits: boolean;
  setZeroCredits: (value: boolean) => void;
  setHasBillingMethod: (value: boolean) => void;
  setHasNpwp: (value: boolean) => void;
  setKycUnverified: (value: boolean) => void;
  setZeroEsignCredits: (value: boolean) => void;
  /** Back to the real gate for one scope: its overrides off. */
  resetToRealCase: (scope: MockScope) => void;
}

export const useBillingMockStore = create<BillingMockStore>((set) => ({
  zeroCredits: false,
  hasBillingMethod: false,
  hasNpwp: false,
  kycUnverified: false,
  zeroEsignCredits: false,
  setZeroCredits: (zeroCredits) => set({ zeroCredits }),
  setHasBillingMethod: (hasBillingMethod) => set({ hasBillingMethod }),
  setHasNpwp: (hasNpwp) => set({ hasNpwp }),
  setKycUnverified: (kycUnverified) => set({ kycUnverified }),
  setZeroEsignCredits: (zeroEsignCredits) => set({ zeroEsignCredits }),
  resetToRealCase: (scope) =>
    set(
      scope === 'estamp'
        ? { zeroCredits: false, hasBillingMethod: false, hasNpwp: false }
        : { kycUnverified: false, zeroEsignCredits: false },
    ),
}));

/** True while no override of the scope is on, i.e. its real gate applies. */
export const useIsRealCase = (scope: MockScope) =>
  useBillingMockStore((s) =>
    scope === 'estamp'
      ? !s.zeroCredits && !s.hasBillingMethod && !s.hasNpwp
      : !s.kycUnverified && !s.zeroEsignCredits,
  );
