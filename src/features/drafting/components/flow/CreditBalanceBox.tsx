import { Sparkles } from 'lucide-react';
import { useAiTokenStore } from '../../billing';
import { useFlowCopy } from '../../flow-i18n';

/** Editor's bottom-right card: the AI credits left after generating. */
export function CreditBalanceBox() {
  const { copy } = useFlowCopy();
  const tokens = useAiTokenStore((s) => s.tokens);

  return (
    <aside
      aria-label={copy.creditBalance}
      className="shadow-elevation-2 fixed bottom-6 right-6 z-30 flex items-center gap-3 rounded-xl border border-neutral-200 bg-white py-2.5 pl-3 pr-4"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-100">
        <Sparkles aria-hidden="true" className="size-4 text-neutral-700" />
      </span>
      <span className="flex flex-col">
        <span className="text-xs leading-4 text-neutral-500">{copy.creditBalance}</span>
        <span
          aria-live="polite"
          className="text-sm font-medium tabular-nums leading-5 text-neutral-900"
        >
          {copy.tokensCount(tokens)}
        </span>
      </span>
    </aside>
  );
}
