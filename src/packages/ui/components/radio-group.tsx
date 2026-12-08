import { forwardRef, type HTMLAttributes, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export type RadioGroupProps = HTMLAttributes<HTMLDivElement>;

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('flex flex-wrap items-center gap-4', className)} {...props} />
    );
  },
);
RadioGroup.displayName = 'RadioGroup';

export interface RadioGroupItemProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <label className="flex cursor-pointer items-center gap-2">
        <input
          ref={ref}
          type="radio"
          className={cn(
            'accent-brand-600 focus-visible:ring-brand-600 size-4 rounded-full border border-neutral-200 bg-white outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          {...props}
        />
        {label && <span className="text-[13px] text-neutral-900">{label}</span>}
      </label>
    );
  },
);
RadioGroupItem.displayName = 'RadioGroupItem';
