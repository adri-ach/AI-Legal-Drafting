import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { DefaultCloseIcon } from './icons';
import { TooltipProvider, TooltipRoot, TooltipTrigger, TooltipContent } from './tooltip';

// Re-export Dialog primitives for escape hatches (drawer uses Dialog under the hood)
export { DialogPrimitive as DrawerPrimitive };

// ============================================================================
// TruncatedTitle — single-line title that ellipsizes and shows a tooltip with
// the full text on hover, only when the text actually overflows.
// ============================================================================

interface TruncatedTitleProps {
  children: string;
  className?: string;
}

function TruncatedTitle({ children, className }: TruncatedTitleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollWidth > el.clientWidth);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);

  // Trigger stays mounted so the ResizeObserver tracks the live node; the tooltip
  // is fully controlled and only allowed open when the text actually overflows.
  return (
    <TooltipProvider delayDuration={150}>
      <TooltipRoot open={open && overflowing} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <span ref={ref} className={cn('block truncate', className)}>
            {children}
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-md">{children}</TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}

// ============================================================================
// DrawerShell
// ============================================================================

interface DrawerShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  bodyClassName?: string;
  closeIcon?: ReactNode;
  closeLabel?: string;
  zClassName?: string;
  overlayClassName?: string;
  contentClassName?: string;
  headerClassName?: string;
  footerClassName?: string;
}

export function DrawerShell({
  open,
  onOpenChange,
  title,
  children,
  footer,
  maxWidthClass = 'max-w-[50%]',
  bodyClassName = 'bg-neutral-50 flex-1 overflow-y-auto px-6 py-6',
  closeIcon,
  closeLabel = 'Close',
  zClassName = 'z-50',
  overlayClassName,
  contentClassName,
  headerClassName,
  footerClassName,
}: DrawerShellProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
    }
  }, [open]);

  // Safety: if animationend never fires, clean up after the animation duration
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => {
      setMounted(false);
      setClosing(false);
      onOpenChangeRef.current(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [closing]);

  if (!mounted) return null;

  const visuallyOpen = open && !closing;

  return (
    <DialogPrimitive.Root
      open={open || closing}
      onOpenChange={(next) => {
        if (next) {
          onOpenChange(next);
        } else {
          // Don't notify parent yet — play the close animation first
          setClosing(true);
        }
      }}
    >
      <DialogPrimitive.Portal forceMount>
        <DialogPrimitive.Overlay
          forceMount
          className={cn(
            `fixed inset-0 ${zClassName} bg-black/20`,
            visuallyOpen ? 'fade-in' : 'fade-out pointer-events-none',
            overlayClassName,
          )}
        />
        <DialogPrimitive.Content
          forceMount
          className={cn(
            `fixed right-0 top-0 ${zClassName} flex h-full w-full flex-col`,
            maxWidthClass,
            'bg-neutral-0 shadow-elevation-1',
            visuallyOpen ? 'slide-in-from-right' : 'slide-out-to-right pointer-events-none',
            contentClassName,
          )}
          onAnimationEnd={(e) => {
            if (
              !visuallyOpen &&
              e.animationName === 'slide-out-to-right' &&
              e.target === e.currentTarget
            ) {
              setMounted(false);
              setClosing(false);
              onOpenChangeRef.current(false);
            }
          }}
        >
          {/* Header */}
          <div
            className={cn(
              'flex shrink-0 items-center justify-between gap-2 border-b border-neutral-200 px-6 py-4',
              headerClassName,
            )}
          >
            <DialogPrimitive.Title className="min-w-0 flex-1 text-[22px] font-medium leading-8 text-neutral-900">
              {typeof title === 'string' ? <TruncatedTitle>{title}</TruncatedTitle> : title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                className="focus-visible:ring-brand-600 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 outline-none transition-colors hover:text-neutral-900 focus-visible:ring-2"
                aria-label={closeLabel}
              >
                {closeIcon ?? <DefaultCloseIcon className="size-6" />}
              </button>
            </DialogPrimitive.Close>
          </div>

          {/* Body */}
          <div className={bodyClassName}>{children}</div>

          {/* Footer */}
          {footer && (
            <div
              className={cn(
                'flex h-20 shrink-0 items-center justify-between border-t border-neutral-200 bg-white px-6',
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
