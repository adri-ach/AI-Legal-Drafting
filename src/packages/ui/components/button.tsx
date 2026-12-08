import { Slot } from '@radix-ui/react-slot';
import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../lib/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?:
    | 'default'
    | 'outline'
    | 'ghost'
    | 'primary'
    | 'outline-primary'
    | 'outline-secondary'
    | 'outline-dark';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const variantClasses: Record<string, string> = {
  default: 'bg-neutral-900 text-white hover:bg-neutral-800',
  outline: 'border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50',
  ghost: 'text-neutral-900 hover:bg-neutral-100',
  primary: 'bg-brand-600 text-white hover:bg-brand-700 rounded-full',
  'outline-primary':
    'border border-brand-600 bg-transparent text-brand-600 hover:bg-brand-50 rounded-full',
  'outline-secondary':
    'border border-neutral-200 bg-transparent text-neutral-600 hover:bg-neutral-100 rounded-full',
  'outline-dark':
    'border border-neutral-700 bg-white text-neutral-800 hover:bg-neutral-50 rounded-full',
};

const sizeClasses: Record<string, string> = {
  xs: 'h-7 px-3 text-xs gap-1',
  sm: 'h-8 px-4 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', asChild = false, variant = 'default', size = 'md', ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    const classes = cn(
      'inline-flex cursor-pointer items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-50',
      'rounded-md',
      variantClasses[variant],
      sizeClasses[size],
      className,
    );

    return <Comp className={classes} ref={ref} {...props} />;
  },
);

Button.displayName = 'Button';
