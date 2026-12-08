import { ArrowUpwardIcon } from './icons';
import { cn } from '../lib/cn';

export interface SortableHeaderProps<T extends string> {
  label: string;
  currentSortBy: T;
  currentSortOrder: 'asc' | 'desc';
  field: T;
  onSort: (sortBy: T, sortOrder?: 'asc' | 'desc') => void;
}

export function SortableHeader<T extends string>({
  label,
  currentSortBy,
  currentSortOrder,
  field,
  onSort,
}: SortableHeaderProps<T>) {
  const isActive = currentSortBy === field;
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="flex w-full cursor-pointer items-center justify-between gap-1 text-left text-[13px] font-medium leading-4 text-neutral-500 hover:text-neutral-900"
    >
      <span>{label}</span>
      <span
        className={cn(
          'flex shrink-0 cursor-pointer transition-transform',
          isActive && currentSortOrder === 'desc' && 'rotate-180',
        )}
      >
        <ArrowUpwardIcon className="size-4 shrink-0" aria-hidden />
      </span>
    </button>
  );
}
