import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, startIcon, endIcon, ...props }, ref) => {
    return (
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm transition-colors focus-within:border-neutral-600',
          className,
        )}
      >
        {startIcon && <span className="flex-shrink-0 text-neutral-600">{startIcon}</span>}
        <input
          ref={ref}
          className="w-full bg-transparent text-sm font-normal leading-5 text-neutral-950 outline-none placeholder:text-neutral-500"
          {...props}
        />
        {endIcon && <span className="flex-shrink-0 text-neutral-600">{endIcon}</span>}
      </div>
    );
  },
);
Input.displayName = 'Input';
