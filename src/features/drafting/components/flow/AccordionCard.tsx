import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { StatusCircle } from '../workspace/StatusCircle';

/**
 * Figma "Accordion / Card" (1225:2392): one bordered card per questionnaire section, stacked
 * 12px apart. The header carries the section's answered state; `id` is the scroll target.
 */
export function AccordionCard({
  id,
  title,
  subtitle,
  done,
  answered,
  total,
  open,
  onToggle,
  onConfirm,
  onClear,
  canConfirm = false,
  canClear = true,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  done: boolean;
  /** Filled questions in this card; shown as `answered/total questions` when `total` is set. */
  answered?: number;
  total?: number;
  open: boolean;
  onToggle: () => void;
  /** Footer actions (Figma 1260:4093); the footer shows only when `onConfirm` is set. */
  onConfirm?: () => void;
  /** Empties the card's answers; omitted for cards with nothing to clear. */
  onClear?: () => void;
  /** Confirm stays disabled until every question is answered and something changed since the last Confirm. */
  canConfirm?: boolean;
  /** Clear stays disabled while the card has unconfirmed edits. */
  canClear?: boolean;
  children: ReactNode;
}) {
  const { copy } = useFlowCopy();
  const bodyId = `${id}-body`;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-border-default shadow-xs scroll-mt-4 overflow-clip rounded-md border bg-white"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
        className={cn('flex w-full items-center gap-3 text-left', open ? 'px-4 pt-4' : 'p-4')}
      >
        <StatusCircle
          state={done ? 'done' : 'todo'}
          className={cn('size-5', !done && 'border-success-100 bg-success-50')}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span id={`${id}-title`} className="text-sm font-medium leading-5 text-neutral-800">
            {title}
          </span>
          {subtitle && (
            <span className="text-[11px] leading-[1.5] text-neutral-500">{subtitle}</span>
          )}
        </span>
        {total !== undefined && (
          <span
            className={cn(
              'shrink-0 text-[11px] tabular-nums leading-4',
              done ? 'text-success-600 font-medium' : 'text-neutral-500',
            )}
          >
            {copy.questionCount(answered ?? 0, total)}
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 text-neutral-800 transition-transform motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <div id={bodyId} className="flex flex-col px-4 pb-4">
          {/* Question rows draw their own dividers, so they share one parent apart from the footer. */}
          <div className="flex flex-col">{children}</div>
          {onConfirm && (
            <div className="border-border-default flex justify-end gap-1 border-t pt-3">
              {onClear && (
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  disabled={!canClear}
                  onClick={onClear}
                  className="shadow-xs text-xs"
                >
                  {copy.clear}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                disabled={!canConfirm}
                onClick={onConfirm}
                className="disabled:text-neutral-350 rounded-full text-xs disabled:bg-neutral-200 disabled:opacity-100"
              >
                {copy.confirm}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
