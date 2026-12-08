import { useEffect, useRef } from 'react';
import { cn } from '../lib/cn';

export interface CheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  onClick?: (e: React.MouseEvent<HTMLInputElement>) => void;
  'aria-label'?: string;
  className?: string;
}

export function Checkbox({
  checked,
  indeterminate = false,
  disabled,
  onChange,
  onClick,
  'aria-label': ariaLabel,
  className,
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.checked)}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        'accent-brand-600 size-4 shrink-0 cursor-pointer rounded border-2 border-neutral-200 bg-white',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    />
  );
}
