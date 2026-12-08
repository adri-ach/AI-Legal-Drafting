import { useState } from 'react';
import { useAiTokenStore } from '../billing';
import { dismissGenerateConfirm, generateConfirmDismissed } from '../onboarding';

/**
 * Gates an AI generation behind the token-usage confirmation. `ask(value)` runs `run(value)` at
 * once when "Don't show this again" was confirmed earlier, otherwise opens the dialog described
 * by `dialogProps` (spread onto GenerateConfirmDialog).
 */
export function useGenerateConfirm<T>(
  run: (value: T) => void,
  kind: 'draft' | 'template' = 'draft',
) {
  const balance = useAiTokenStore((s) => s.tokens);
  const [pending, setPending] = useState<{ value: T } | null>(null);

  const ask = (value: T) => {
    if (generateConfirmDismissed()) run(value);
    else setPending({ value });
  };
  const onCancel = () => setPending(null);
  const onConfirm = (dontShowAgain: boolean) => {
    const current = pending;
    setPending(null);
    if (dontShowAgain) dismissGenerateConfirm();
    if (current) run(current.value);
  };
  return { ask, dialogProps: { open: pending !== null, kind, balance, onCancel, onConfirm } };
}
