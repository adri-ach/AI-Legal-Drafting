import { type ComponentProps } from 'react';
import { Group, Panel, Separator, useDefaultLayout } from 'react-resizable-panels';
import { cn } from '../lib/cn';

export type ResizablePanelGroupProps = ComponentProps<typeof Group> & {
  /** Pass a unique ID to persist panel sizes to localStorage across page reloads. */
  persistId?: string;
};

export function ResizablePanelGroup({ className, persistId, ...props }: ResizablePanelGroupProps) {
  const persisted = useDefaultLayout(
    persistId ? { id: persistId, storage: localStorage } : { id: '' },
  );

  return (
    <Group
      className={cn('flex h-full w-full', className)}
      {...(persistId
        ? {
            defaultLayout: persisted.defaultLayout,
            onLayoutChanged: persisted.onLayoutChanged,
          }
        : {})}
      {...props}
    />
  );
}

export type ResizablePanelProps = ComponentProps<typeof Panel>;

export const ResizablePanel = Panel;

export type ResizableHandleProps = ComponentProps<typeof Separator>;

export function ResizableHandle({ className, ...props }: ResizableHandleProps) {
  return (
    <Separator
      className={cn(
        'relative flex w-px items-center justify-center bg-neutral-200',
        'after:absolute after:inset-y-0 after:-left-1 after:-right-1',
        'hover:bg-neutral-300',
        'data-[resize-handle-active]:bg-brand-600',
        'focus-visible:ring-brand-600 focus-visible:outline-none focus-visible:ring-1',
        'transition-colors',
        className,
      )}
      {...props}
    />
  );
}
