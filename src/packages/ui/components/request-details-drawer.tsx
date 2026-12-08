import type { ReactNode } from 'react';
import { DrawerShell } from './drawer';
import { FileTypeIcon } from './file-type-icon';

export interface RequestDetailsDocument {
  id: string;
  fileName: string;
  mimeType?: string | null;
}

export interface RequestDetailsField {
  label: string;
  value: ReactNode;
}

export interface RequestDetailsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** Rendered into the top grid, in order. */
  fields: RequestDetailsField[];
  /** Grid column count for `fields`. Defaults to 3. */
  columns?: 2 | 3;
  descriptionLabel: string;
  description: ReactNode;
  /** Omit to hide the supporting-documents section entirely. */
  documents?: RequestDetailsDocument[];
  documentsLabel?: string;
  noDocumentsLabel?: string;
  previewAriaLabel?: (fileName: string) => string;
  onDocumentSelect?: (doc: RequestDetailsDocument) => void;
  /** Extra block rendered below the description, e.g. an expert/client summary card. */
  aside?: ReactNode;
  footer?: ReactNode;
  closeIcon?: ReactNode;
  closeLabel?: string;
  maxWidthClass?: string;
  zClassName?: string;
  /** Escape hatch for app-owned overlays, e.g. a document preview modal. */
  children?: ReactNode;
}

function Field({ label, value }: RequestDetailsField) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-neutral-900">{value}</p>
    </div>
  );
}

const GRID_COLS_CLASS: Record<2 | 3, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
};

/**
 * Presentational request/project summary drawer shared by the document repository and the
 * expert portal. Has no i18n runtime — every user-facing string arrives as a prop.
 */
export function RequestDetailsDrawer({
  open,
  onOpenChange,
  title,
  fields,
  columns = 3,
  descriptionLabel,
  description,
  documents,
  documentsLabel,
  noDocumentsLabel,
  previewAriaLabel,
  onDocumentSelect,
  aside,
  footer,
  closeIcon,
  closeLabel = 'Close',
  maxWidthClass = 'max-w-[480px]',
  zClassName,
  children,
}: RequestDetailsDrawerProps) {
  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      closeIcon={closeIcon}
      closeLabel={closeLabel}
      maxWidthClass={maxWidthClass}
      zClassName={zClassName}
      footer={footer}
    >
      <div className="flex flex-col gap-6">
        <div className={`grid ${GRID_COLS_CLASS[columns]} gap-x-4 gap-y-5`}>
          {fields.map((field, index) => (
            <Field key={index} label={field.label} value={field.value} />
          ))}
        </div>

        <div>
          <p className="text-sm text-neutral-500">{descriptionLabel}</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-5 text-neutral-800">
            {description}
          </p>
        </div>

        {aside}

        {documents && (
          <div>
            <p className="text-sm text-neutral-500">{documentsLabel}</p>
            {documents.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-400">{noDocumentsLabel}</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {documents.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => onDocumentSelect?.(doc)}
                      aria-label={previewAriaLabel?.(doc.fileName)}
                      className="focus-visible:outline-brand-500 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-left transition-colors hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
                    >
                      <FileTypeIcon
                        fileName={doc.fileName}
                        mimeType={doc.mimeType}
                        className="size-5 shrink-0 text-neutral-500"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">
                        {doc.fileName}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {children}
    </DrawerShell>
  );
}
