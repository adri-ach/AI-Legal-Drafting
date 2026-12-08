import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

// Re-export primitives for convenience
export const DropdownRoot = DropdownMenu.Root;
export const DropdownTrigger = DropdownMenu.Trigger;
export const DropdownPortal = DropdownMenu.Portal;
export const DropdownSeparator = DropdownMenu.Separator;

/**
 * Pre-styled DropdownMenu.Content with shared border, shadow, and padding.
 */
export function DropdownContent({
  className,
  sideOffset = 4,
  align = 'end',
  ...props
}: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Content
      className={cn(
        'shadow-elevation-2 z-50 min-w-[160px] rounded-xl border border-neutral-200 bg-white py-3',
        className,
      )}
      sideOffset={sideOffset}
      align={align}
      {...props}
    />
  );
}

/**
 * Pre-styled DropdownMenu.Label for section headers.
 */
export function DropdownLabel({ className, ...props }: ComponentProps<typeof DropdownMenu.Label>) {
  return (
    <DropdownMenu.Label
      className={cn('px-4 py-2 text-[11px] font-medium leading-4 text-neutral-500', className)}
      {...props}
    />
  );
}

/**
 * Pre-styled DropdownMenu.Item with shared hover/focus styles.
 */
export function DropdownItem({ className, ...props }: ComponentProps<typeof DropdownMenu.Item>) {
  return (
    <DropdownMenu.Item
      className={cn(
        'flex cursor-pointer items-center gap-2 px-4 py-2 text-[13px] leading-5 text-neutral-900 outline-none hover:bg-neutral-50 focus:bg-neutral-50 data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
        className,
      )}
      {...props}
    />
  );
}
