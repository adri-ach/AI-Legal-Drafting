import * as TogglePrimitive from '@radix-ui/react-toggle';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../lib/cn';

export interface ToggleProps extends ComponentPropsWithoutRef<typeof TogglePrimitive.Root> {
  variant?: 'default' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

const variantClasses: Record<string, string> = {
  default:
    'bg-transparent hover:bg-neutral-100 data-[state=on]:bg-neutral-200 data-[state=on]:text-neutral-900',
  outline:
    'border border-neutral-200 bg-transparent hover:bg-neutral-100 data-[state=on]:bg-neutral-100',
};

const sizeClasses: Record<string, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
};

export const Toggle = forwardRef<React.ComponentRef<typeof TogglePrimitive.Root>, ToggleProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <TogglePrimitive.Root
        ref={ref}
        className={cn(
          'inline-flex cursor-pointer items-center justify-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-50',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Toggle.displayName = 'Toggle';
