import { useEffect } from 'react';
import autoAwesomeIcon from '../../assets/auto-awesome.svg';

const VISIBLE_MS = 6000;

/**
 * Info alert (Figma "01 Alert", 1263:5178) floated at the top right of the questionnaire when
 * AI Draft prepared it. It dismisses itself after a few seconds.
 */
export function AiPreparedAlert({
  title,
  body,
  onDismiss,
}: {
  title: string;
  body: string;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      role="status"
      className="animate-slide-in-from-right border-alert-info-border bg-alert-info-bg pointer-events-none fixed right-6 top-[129px] z-40 flex w-[318px] max-w-[calc(100vw-48px)] items-center gap-3 rounded-lg border py-3 pl-4 pr-3 shadow-sm"
    >
      <img src={autoAwesomeIcon} alt="" width={24} height={24} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-alert-info-text text-sm font-medium leading-[18px] tracking-[0.15px]">
          {title}
        </p>
        <p className="text-alert-info-text text-xs leading-4">{body}</p>
      </div>
    </div>
  );
}
