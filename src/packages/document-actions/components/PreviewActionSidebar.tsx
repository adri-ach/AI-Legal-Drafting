import { type ReactNode } from 'react';
import { ChevronRightIcon } from './icons';

interface PreviewActionSidebarProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Reusable sidebar shell for preview modal action panels: a "← {label}" header
 * animated in from the left, stacked above arbitrary content. Width-neutral —
 * the wrapped content (e.g. ESignSidebar/EStampSidebar) owns its own width and
 * border so it renders identically here and inside the drawer presentation.
 */
export function PreviewActionSidebar({ label, onClose, children }: PreviewActionSidebarProps) {
  return (
    <div className="slide-in-from-left flex h-full shrink-0 flex-col">
      {/* Header row */}
      <div className="flex shrink-0 items-center gap-2 border-b border-neutral-100 bg-white px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="focus-visible:ring-brand-600 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 outline-none transition-colors hover:text-neutral-900 focus-visible:ring-2"
          aria-label={label}
        >
          <ChevronRightIcon className="size-5 rotate-180" />
        </button>
        <span className="text-sm font-medium leading-5 text-neutral-900">{label}</span>
      </div>

      {/* Content region */}
      <div className="flex min-h-0 flex-1">{children}</div>
    </div>
  );
}
