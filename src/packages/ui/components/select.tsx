import * as SelectPrimitive from '@radix-ui/react-select';
import { forwardRef, useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CaretDownIcon, CheckIcon } from './icons';

export interface SelectOption {
  label: string;
  value: string;
  /** Rendered left of the label in the dropdown list only — the trigger shows the label alone. */
  icon?: ReactNode;
  /** Secondary line under the label in the dropdown list only. */
  description?: string;
}

export interface SelectProps {
  id?: string;
  /** Accessible name for a trigger with no visible label. */
  ariaLabel?: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Section label pinned above the options. */
  heading?: string;
  /** Helper row pinned below the options. */
  hint?: ReactNode;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
  itemClassName?: string;
  searchInputClassName?: string;
  viewportClassName?: string;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      id,
      ariaLabel,
      options,
      value,
      onValueChange,
      placeholder = 'Select...',
      searchPlaceholder = 'Search...',
      heading,
      hint,
      searchable = true,
      disabled = false,
      className,
      contentClassName,
      itemClassName,
      searchInputClassName,
      viewportClassName,
    },
    ref,
  ) => {
    const [searchQuery, setSearchQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    // Select.Content lacks onOpenAutoFocus (unlike Dialog/Popover),
    // so we use a callback ref to focus after Radix finishes its focus cycle
    const searchInputRef = useCallback((node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (node) requestAnimationFrame(() => node.focus());
    }, []);

    const filteredOptions =
      searchable && searchQuery
        ? options.filter((opt) => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
        : options;

    return (
      <SelectPrimitive.Root
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        onOpenChange={(open) => {
          if (!open) setSearchQuery('');
        }}
      >
        <SelectPrimitive.Trigger
          id={id}
          aria-label={ariaLabel}
          ref={ref}
          title={options.find((opt) => opt.value === value)?.label}
          className={cn(
            'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] leading-5 transition-colors',
            'hover:bg-neutral-50 focus:border-neutral-600 focus:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'data-[placeholder]:text-neutral-500',
            className,
          )}
        >
          {/* One left-aligned line; the full label stays readable via the tooltip.
              Wrapped because Radix's Select.Value drops `className`. */}
          <span className="min-w-0 flex-1 truncate text-left">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon asChild>
            <CaretDownIcon className="size-4 flex-shrink-0 text-neutral-600" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            className={cn(
              'animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 pointer-events-auto z-[10001] max-h-96 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg',
              contentClassName,
            )}
            position="popper"
            sideOffset={4}
          >
            {searchable && (
              <div className="border-b border-neutral-200 p-2">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    // Re-focus after Radix's internal focus management steals focus to viewport items
                    requestAnimationFrame(() => inputRef.current?.focus());
                  }}
                  className={cn(
                    'w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-950 outline-none placeholder:text-neutral-500 focus:border-neutral-600',
                    searchInputClassName,
                  )}
                  onKeyDown={(e) => {
                    // Prevent Radix's typeahead and keyboard navigation from stealing focus
                    e.stopPropagation();
                  }}
                />
              </div>
            )}

            {heading && (
              <div className="border-b border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-500">
                {heading}
              </div>
            )}

            <SelectPrimitive.Viewport
              className={cn('max-h-64 overflow-y-auto p-1', viewportClassName)}
            >
              {filteredOptions.length === 0 ? (
                <div className="py-6 text-center text-[13px] text-neutral-500">
                  No results found
                </div>
              ) : (
                filteredOptions.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    className={cn(
                      'relative flex cursor-pointer select-none items-center gap-2 rounded-md px-3 py-2 text-[13px] text-neutral-950 outline-none hover:bg-neutral-50 focus:bg-neutral-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                      itemClassName,
                    )}
                  >
                    {option.icon && (
                      <span className="flex shrink-0 items-center">{option.icon}</span>
                    )}
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                      {option.description && (
                        <span className="text-xs leading-4 text-neutral-500">
                          {option.description}
                        </span>
                      )}
                    </span>
                    <SelectPrimitive.ItemIndicator className="ml-auto">
                      <CheckIcon className="text-brand-600 size-4" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))
              )}
            </SelectPrimitive.Viewport>

            {hint && (
              <div className="flex items-center gap-2 border-t border-neutral-200 px-3 py-2 text-xs text-neutral-500">
                {hint}
              </div>
            )}
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  },
);

Select.displayName = 'Select';

// Export individual primitives for custom usage
export const SelectRoot = SelectPrimitive.Root;
export const SelectTrigger = SelectPrimitive.Trigger;
export const SelectValue = SelectPrimitive.Value;
export const SelectContent = SelectPrimitive.Content;
export const SelectItem = SelectPrimitive.Item;
export const SelectIcon = SelectPrimitive.Icon;
export const SelectPortal = SelectPrimitive.Portal;
export const SelectViewport = SelectPrimitive.Viewport;
export const SelectItemText = SelectPrimitive.ItemText;
export const SelectItemIndicator = SelectPrimitive.ItemIndicator;
