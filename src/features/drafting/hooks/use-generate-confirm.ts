import { useState } from 'react';
import { AI_ACTION_COST, useAiTokenStore } from '../billing';
import { dismissGenerateConfirm, generateConfirmDismissed } from '../onboarding';

/**
 * Gates an AI action behind the token-usage confirmation and charges it. `ask(value)` runs
 * `run(value)` at once when "Don't show this again" was confirmed earlier, otherwise opens the
 * dialog described by `dialogProps` (spread onto GenerateConfirmDialog). With no tokens left the
 * dialog always opens, and cannot continue.
 */
export function useGenerateConfirm<T>(
  run: (value: T) => void,
  kind: 'draft' | 'extract' = 'draft',
) {
  const balance = useAiTokenStore((s) => s.tokens);
  const [pending, setPending] = useState<{ value: T } | null>(null);

  const proceed = (value: T) => {
    useAiTokenStore.getState().spend(AI_ACTION_COST);
    run(value);
  };
  const ask = (value: T) => {
    if (balance >= AI_ACTION_COST && generateConfirmDismissed(kind)) proceed(value);
    else setPending({ value });
  };
  const onCancel = () => setPending(null);
  const onConfirm = (dontShowAgain: boolean) => {
    const current = pending;
    setPending(null);
    if (dontShowAgain) dismissGenerateConfirm(kind);
    if (current) proceed(current.value);
  };
  return {
    ask,
    dialogProps: { open: pending !== null, kind, balance, onCancel, onConfirm },
  };
}
