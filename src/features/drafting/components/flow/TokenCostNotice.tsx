import { useState } from 'react';
import { Button } from '@business-control-ui/ui';
import { CircleAlert } from 'lucide-react';
import { useFlowCopy } from '../../flow-i18n';

/**
 * Floating notice explaining when a token is charged, shown from the draft onboarding through
 * the questionnaire. Dismissing it only hides it for the current page — it reappears whenever
 * this component remounts (navigating back into the flow, resetting the draft, reloading).
 */
// Hidden for now (product decision): the cost is explained in the generate confirmation instead.
const SHOW_TOKEN_COST_NOTICE = false;

export function TokenCostNotice() {
  const { copy } = useFlowCopy();
  const [dismissed, setDismissed] = useState(false);

  if (!SHOW_TOKEN_COST_NOTICE || dismissed) return null;

  const dismiss = () => setDismissed(true);

  return (
    <div
      role="status"
      className="shadow-elevation-2 fixed bottom-6 left-1/2 z-[var(--z-toast)] flex w-[calc(100vw-32px)] max-w-[840px] -translate-x-1/2 items-center gap-4 rounded-xl border border-neutral-200 bg-white px-5 py-3.5"
    >
      <CircleAlert aria-hidden="true" className="size-4 shrink-0 text-neutral-500" />
      <p className="flex-1 text-xs leading-[1.6] text-neutral-700">{copy.tokenCostNotice}</p>
      <Button size="sm" variant="primary" onClick={dismiss} className="shrink-0 text-xs">
        {copy.tokenCostNoticeDismiss}
      </Button>
    </div>
  );
}
