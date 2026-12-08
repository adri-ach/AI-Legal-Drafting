import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface FormMessageProps extends HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

export function FormMessage({ className, children, ...props }: FormMessageProps) {
  if (!children) return null;

  return (
    <p className={cn('text-error-500 text-[11px]', className)} role="alert" {...props}>
      {children}
    </p>
  );
}
