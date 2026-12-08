import { TooltipProvider, TooltipRoot, TooltipTrigger, TooltipContent } from './tooltip';
import { CheckCircleFilledIcon } from './icons';
import { cn } from '../lib/cn';

export type PillVariant = 'success' | 'warning' | 'error' | 'neutral' | 'progress';

const pillStyles: Record<PillVariant, string> = {
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  error: 'bg-error-50 text-error-600',
  neutral: 'bg-neutral-100 text-neutral-600',
  progress: 'bg-progress-50 text-progress-600',
};

export interface StatusPillProps {
  variant: PillVariant;
  label: string;
  /** Rendered inside the pill after the label — e.g. a chevron when the pill opens a menu. */
  trailing?: React.ReactNode;
}

export function StatusPill({ variant, label, trailing }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-light leading-4',
        pillStyles[variant],
      )}
    >
      {variant === 'success' && <CheckCircleFilledIcon className="size-3.5 shrink-0" />}
      {label}
      {trailing}
    </span>
  );
}

export function StatusPillWithTooltip({
  variant,
  label,
  tooltip,
}: {
  variant: PillVariant;
  label: string;
  tooltip: string;
}) {
  return (
    <TooltipProvider delayDuration={300}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          <span className="shrink-0">
            <StatusPill variant={variant} label={label} />
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[min(320px,90vw)] whitespace-pre-line">
          {tooltip}
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
