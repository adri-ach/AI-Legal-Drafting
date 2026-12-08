import { Link } from '@tanstack/react-router';
import { Share2 } from 'lucide-react';
import { FileTypeIcon, cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import type { FileRow } from '../../repository';
import { useShareCopy } from '../../share-i18n';
import { useStampCopy } from '../../stamp-i18n';

const formatUpdated = (value: string, locale: 'en' | 'id') =>
  value
    ? new Date(value).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

/**
 * The folder's file list. Generated drafts carry a Draft label (Final once published) and
 * open in the editor; a published draft also lists its PDF.
 */
export function FileList({
  rows,
  highlightId,
  onShare,
}: {
  rows: FileRow[];
  highlightId?: string;
  onShare: (draftId: string) => void;
}) {
  const { copy, locale } = useFlowCopy();
  const { copy: shareCopy } = useShareCopy();
  const { copy: stampCopy } = useStampCopy();
  if (!rows.length) {
    return (
      <p className="border-border-default rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-neutral-500">
        {copy.emptyFolder}
      </p>
    );
  }
  return (
    <table className="border-border-default w-full overflow-hidden rounded-2xl border text-sm">
      <thead className="bg-neutral-50 text-left text-xs text-neutral-500">
        <tr>
          <th className="px-4 py-2.5 font-medium">{copy.fileName}</th>
          <th className="hidden w-48 px-4 py-2.5 font-medium sm:table-cell">{copy.lastUpdated}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.id}
            data-highlighted={row.id === highlightId || undefined}
            className={cn(
              'border-border-default border-t',
              row.id === highlightId ? 'bg-progress-50' : 'bg-white',
            )}
          >
            <td className="px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileTypeIcon fileName={row.name} className="size-6 shrink-0" />
                {row.draftId ? (
                  <Link
                    to={row.opens === 'pdf' ? '/drafts/$draftId/pdf' : '/drafts/$draftId'}
                    params={{ draftId: row.draftId }}
                    className="text-link truncate font-medium hover:underline"
                  >
                    {row.name}
                  </Link>
                ) : (
                  <span className="truncate text-neutral-800">{row.name}</span>
                )}
                {row.label && (
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium',
                      row.label === 'draft'
                        ? 'bg-warning-50 text-warning-700'
                        : row.label === 'final'
                          ? 'bg-success-50 text-success-700'
                          : 'bg-progress-50 text-progress-600',
                    )}
                  >
                    {row.label === 'draft'
                      ? copy.draftLabel
                      : row.label === 'final'
                        ? shareCopy.finalLabel
                        : stampCopy.stampedLabel}
                  </span>
                )}
                {row.draftId && row.opens === 'editor' && (
                  <button
                    type="button"
                    aria-label={`${shareCopy.share}: ${row.name}`}
                    title={shareCopy.share}
                    onClick={() => row.draftId && onShare(row.draftId)}
                    className="ml-auto shrink-0 rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100"
                  >
                    <Share2 className="size-4" />
                  </button>
                )}
              </div>
            </td>
            <td className="hidden px-4 py-3 text-neutral-600 sm:table-cell">
              {formatUpdated(row.updatedAt, locale)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
