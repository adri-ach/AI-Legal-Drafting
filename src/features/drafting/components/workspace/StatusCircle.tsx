import { Check } from 'lucide-react';
import { cn } from '@business-control-ui/ui';

/** 24px status dot from the Figma stepper and question headers. */
export function StatusCircle({
  state,
  label,
  className,
}: {
  state: 'done' | 'active' | 'todo';
  /** Step number for active/todo states; done shows a check. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs font-bold',
        state === 'done' && 'bg-success-600 border-success-100 text-white',
        state === 'active' && 'border-brand-accent text-brand-accent bg-white',
        state === 'todo' && 'text-neutral-350 border-neutral-300 bg-white',
        className,
      )}
    >
      {state === 'done' ? <Check className="size-[13px]" strokeWidth={3} /> : label}
    </span>
  );
}
