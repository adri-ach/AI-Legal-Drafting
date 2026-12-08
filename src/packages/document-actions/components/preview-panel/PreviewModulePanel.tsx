import { useEffect, useRef } from 'react';
import { cn } from '@business-control-ui/ui';
import type { PreviewModule } from './types';

interface PreviewModulePanelProps {
  modules: PreviewModule[];
  /** Show the active cards over the preview on small screens. */
  mobileOpen: boolean;
}

/** Renders the active module's cards. */
export function PreviewModulePanel({ modules, mobileOpen }: PreviewModulePanelProps) {
  const active = modules.find((m) => m.kind === 'panel' && m.available && m.open);
  const panelRef = useRef<HTMLElement>(null);
  const viewKey = active?.id;

  // Restore focus when a module switch unmounts the focused control.
  const previousView = useRef(viewKey);
  useEffect(() => {
    if (previousView.current === viewKey) return;
    previousView.current = viewKey;
    const panel = panelRef.current;
    const focused = document.activeElement;
    // Leave focus alone when it's elsewhere (e.g. the action changed from the header).
    if (!panel || (focused && focused !== document.body && !panel.contains(focused))) return;
    panel.scrollTop = 0;
    panel.querySelector<HTMLElement>('button:not([disabled])')?.focus({ preventScroll: true });
  }, [viewKey, panelRef]);

  if (!active) return null;

  return (
    <aside
      ref={panelRef}
      className={cn(
        // Same grey canvas as the PDF pane, so the cards float like the page does.
        'w-[400px] max-w-full shrink-0 flex-col gap-4 overflow-y-auto p-4 lg:bg-[rgba(98,116,142,0.1)]',
        mobileOpen
          ? 'animate-slide-in-from-left shadow-elevation-2 absolute inset-y-0 left-0 z-20 flex bg-neutral-100 lg:static lg:z-auto lg:animate-none lg:shadow-none'
          : 'hidden lg:flex',
      )}
    >
      <div
        key={active.id}
        data-module={active.id}
        className="animate-fade-in flex shrink-0 flex-col gap-4"
      >
        {active.content}
      </div>
    </aside>
  );
}
