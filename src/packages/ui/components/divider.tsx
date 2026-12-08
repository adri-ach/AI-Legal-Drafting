import { cn } from '../lib/cn';

export interface DividerProps {
  className?: string;
}

export function Divider({ className }: DividerProps) {
  return (
    <div className={cn('py-3', className)}>
      <div className="h-px w-full bg-neutral-200" />
    </div>
  );
}
