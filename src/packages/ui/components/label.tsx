import { forwardRef, type LabelHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, required, children, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn('text-[13px] font-medium leading-5 text-neutral-500', className)}
        {...props}
      >
        {children}
        {required && <span className="text-error-500 ml-0.5">*</span>}
      </label>
    );
  },
);
Label.displayName = 'Label';
