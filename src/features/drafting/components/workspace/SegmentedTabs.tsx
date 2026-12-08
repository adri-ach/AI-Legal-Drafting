import { cn } from '@business-control-ui/ui';

export interface SegmentedTab<T extends string> {
  id: T;
  label: string;
  /** Shown but not selectable; `hint` explains why (tooltip + accessible description). */
  disabled?: boolean;
  hint?: string;
}

/**
 * Two-or-more option segmented control (`role="tablist"`): the onboarding's "From Template |
 * AI Draft" and the draft page's "Template | My Draft". `outlined` is the draft page's variant
 * — a bordered track that sits on the grey workspace.
 */
export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  outlined = false,
}: {
  tabs: SegmentedTab<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  outlined?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'flex w-fit bg-neutral-100 p-1',
        outlined ? 'rounded-full border border-neutral-200' : 'rounded-[10px]',
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={tab.disabled}
            aria-label={tab.label}
            title={tab.hint}
            onClick={() => onChange(tab.id)}
            className={cn(
              'focus-visible:ring-brand-600 flex h-7 min-w-[29px] items-center justify-center px-2 py-1 text-sm font-medium leading-[18px] tracking-[0.15px] outline-none transition-[color,background-color,box-shadow] duration-150 focus-visible:ring-2',
              outlined ? 'rounded-full px-3' : 'rounded-sm',
              active
                ? 'bg-white text-neutral-800 shadow-sm'
                : tab.disabled
                  ? 'cursor-not-allowed text-neutral-400'
                  : 'text-neutral-600 hover:text-neutral-800',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
