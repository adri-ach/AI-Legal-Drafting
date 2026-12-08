import type { SVGProps } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import { FileTypeIcon } from './file-type-icon';

export interface SelectedDocument {
  documentId: string;
  fileName: string;
  mimeType?: string | null;
  isFolder?: boolean;
}

export interface SelectedDocumentsPanelProps {
  documents: SelectedDocument[];
  expanded: boolean;
  onToggleExpanded: () => void;
  onRemove: (documentId: string) => void;
  labels: {
    /** e.g. "3 selected" — `count` is already formatted into the string by the caller. */
    selectedCount: string;
    removeSelected: string;
  };
}

function TrashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M3 6h18" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

/**
 * Collapsible selection tray docked next to a `DocumentTree` picker. Collapsed shows only the
 * count; expanded lists each picked document with a remove button.
 */
export function SelectedDocumentsPanel({
  documents,
  expanded,
  onToggleExpanded,
  onRemove,
  labels,
}: SelectedDocumentsPanelProps) {
  if (documents.length === 0) return null;

  if (!expanded) {
    return (
      <aside className="flex w-[72px] shrink-0 flex-col items-center gap-4 border-l border-neutral-200 bg-white px-3 py-6">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-label={labels.selectedCount}
          className="flex cursor-pointer flex-col items-center gap-2 text-neutral-700"
        >
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-white">
            {documents.length}
          </span>
          <ChevronLeftIcon className="size-5" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex w-[260px] shrink-0 flex-col border-l border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 px-6 py-5">
        <h3 className="text-base font-medium leading-[22px] text-neutral-900">
          {labels.selectedCount}
        </h3>
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-label={labels.removeSelected}
          className="cursor-pointer rounded-full border border-neutral-200 p-1 text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <ul className="flex flex-col divide-y divide-neutral-200">
          {documents.map((doc) => (
            <li key={doc.documentId} className="flex items-start gap-3 py-4">
              <FileTypeIcon
                isFolder={doc.isFolder}
                fileName={doc.fileName}
                mimeType={doc.mimeType}
                className="mt-0.5 size-5 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium leading-5 text-neutral-900">
                  {doc.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(doc.documentId)}
                aria-label={labels.removeSelected}
                className="cursor-pointer rounded p-0.5 text-neutral-500 transition-colors hover:text-neutral-900"
              >
                <TrashIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
