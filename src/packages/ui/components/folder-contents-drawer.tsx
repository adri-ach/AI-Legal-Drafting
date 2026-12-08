import type { ReactNode } from 'react';
import { Button } from './button';
import { DrawerShell } from './drawer';
import { DocumentTree, type DocumentTreeLevel } from './document-tree';

export interface FolderContentsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** One tree level, rooted at the attached folder — same contract as `DocumentTreeProps.useLevel`. */
  useLevel: (parentId: string | undefined, search: string) => DocumentTreeLevel;
  labels: { loading: string; empty: string; close: string };
  /** Raise above another open drawer (the default sits at the base drawer layer). */
  zClassName?: string;
}

/**
 * Read-only browse of a folder attached to a task or project — no selection, just an expandable
 * tree of what's inside. Shares `DocumentTree` with the pickers so nested folders open the same
 * way there and here.
 */
export function FolderContentsDrawer({
  open,
  onOpenChange,
  title,
  useLevel,
  labels,
  zClassName,
}: FolderContentsDrawerProps) {
  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      maxWidthClass="max-w-[520px]"
      zClassName={zClassName}
      overlayClassName="bg-black/40"
      headerClassName="h-20 px-6 py-5"
      footerClassName="h-[68px] px-6 py-4"
      bodyClassName="flex min-h-0 flex-1 flex-col bg-white"
      footer={
        <div className="flex w-full justify-end">
          <Button
            type="button"
            variant="outline-secondary"
            size="md"
            className="!h-9 !rounded-full"
            onClick={() => onOpenChange(false)}
          >
            {labels.close}
          </Button>
        </div>
      }
    >
      <div className="min-h-0 flex-1 overflow-hidden">
        <DocumentTree
          useLevel={useLevel}
          search=""
          selectedIds={EMPTY_IDS}
          onToggle={NOOP}
          readOnly
          labels={labels}
        />
      </div>
    </DrawerShell>
  );
}

const EMPTY_IDS = new Set<string>();
const NOOP = () => {};
