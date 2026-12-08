import { Fragment } from 'react';
import { cn } from '@business-control-ui/ui';

interface GuidedStepsProps {
  steps: string[];
  /** Zero-based index of the active step; earlier steps render as completed. */
  current: number;
  /** Narrow containers (the preview's module panel): only the active step shows its label. */
  compact?: boolean;
  className?: string;
}

/** Horizontal numbered stepper for guided action flows. */
export function GuidedSteps({ steps, current, compact = false, className }: GuidedStepsProps) {
  return (
    <ol className={cn('flex items-center justify-center gap-1', className)}>
      {steps.map((label, index) => {
        const isActive = index === current;
        const isDone = index < current;
        return (
          <Fragment key={label}>
            {index > 0 && (
              <li
                aria-hidden
                className={cn(
                  'bg-neutral-250 h-0.5 shrink-0 rounded-full',
                  compact ? 'min-w-3 flex-1' : 'w-6',
                )}
              />
            )}
            <li
              aria-current={isActive ? 'step' : undefined}
              aria-label={compact && !isActive ? label : undefined}
              className={cn(
                'flex min-h-8 shrink-0 items-center gap-2 rounded-full py-1 pl-1',
                compact && !isActive ? 'pr-1' : 'pr-3',
                isActive && 'bg-progress-50',
              )}
            >
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full border-2 text-xs font-bold leading-5',
                  isActive && 'border-brand-accent text-brand-accent bg-white',
                  isDone && 'border-brand-accent bg-brand-accent text-white',
                  !isActive && !isDone && 'border-neutral-200 bg-neutral-100 text-neutral-400',
                )}
              >
                {index + 1}
              </span>
              {(!compact || isActive) && (
                <span
                  className={cn(
                    'whitespace-nowrap text-xs font-medium leading-5',
                    isActive && 'text-link',
                    isDone && 'text-neutral-900',
                    !isActive && !isDone && 'text-neutral-400',
                  )}
                >
                  {label}
                </span>
              )}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
