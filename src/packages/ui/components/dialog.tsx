import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { DefaultCloseIcon } from './icons';

// Re-export primitives for escape hatches
export const DialogRoot = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogOverlay = DialogPrimitive.Overlay;
export const DialogContent = DialogPrimitive.Content;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
export const DialogClose = DialogPrimitive.Close;

// ============================================================================
// DialogShell
// ============================================================================

interface DialogShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
  closeIcon?: ReactNode;
  closeLabel?: string;
  /** Makes the dialog body scrollable and constrains the dialog height to 90vh */
  scrollable?: boolean;
  /** Additional props passed to DialogPrimitive.Content */
  contentProps?: Omit<ComponentProps<typeof DialogPrimitive.Content>, 'className' | 'children'>;
  /** Tailwind z-index class for overlay + content. Raise above other layers (e.g. a fullscreen preview modal). */
  zClassName?: string;
  /** Extra classes merged onto the dialog surface (e.g. radius). Overrides the defaults. */
  contentClassName?: string;
  /** Replaces the default elevation shadow (kept separate: tailwind-merge cannot dedupe custom shadow tokens). */
  shadowClassName?: string;
  /** Extra classes merged onto the header row (padding, divider). Overrides the defaults. */
  headerClassName?: string;
  /** Extra classes merged onto the title (size, leading). Overrides the defaults. */
  titleClassName?: string;
  /** Extra classes merged onto the footer row (padding, divider). Overrides the defaults. */
  footerClassName?: string;
}

export function DialogShell({
  open,
  onOpenChange,
  title,
  children,
  footer,
  maxWidth = '580px',
  closeIcon,
  closeLabel = 'Close',
  scrollable = false,
  contentProps,
  zClassName = 'z-50',
  contentClassName,
  shadowClassName = 'shadow-elevation-2',
  headerClassName,
  titleClassName,
  footerClassName,
}: DialogShellProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            'fixed inset-0 bg-black/20',
            zClassName,
            'data-[state=open]:animate-in data-[state=open]:fade-in-0',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          )}
        />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-[50%] top-[50%] w-full',
            zClassName,
            'translate-x-[-50%] translate-y-[-50%]',
            shadowClassName,
            'rounded-[12px] bg-white',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            scrollable && 'flex max-h-[90vh] flex-col',
            contentClassName,
          )}
          style={{ maxWidth }}
          {...contentProps}
        >
          {/* Header */}
          <div
            className={cn(
              'flex shrink-0 items-center justify-between border-b border-neutral-100 px-6 py-5',
              headerClassName,
            )}
          >
            <DialogPrimitive.Title
              className={cn('text-[22px] font-medium leading-8 text-neutral-900', titleClassName)}
            >
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                className="focus-visible:ring-brand-600 flex size-9 cursor-pointer items-center justify-center rounded-lg text-neutral-600 outline-none transition-colors hover:text-neutral-900 focus-visible:ring-2"
                aria-label={closeLabel}
              >
                {closeIcon ?? <DefaultCloseIcon className="size-6" />}
              </button>
            </DialogPrimitive.Close>
          </div>

          {/* Body */}
          {scrollable ? <div className="flex-1 overflow-y-auto">{children}</div> : children}

          {/* Footer */}
          {footer && (
            <div
              className={cn(
                'flex shrink-0 items-center justify-between border-t border-neutral-100 px-6 py-5',
                footerClassName,
              )}
            >
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
