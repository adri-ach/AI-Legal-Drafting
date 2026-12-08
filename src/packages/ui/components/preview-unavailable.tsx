import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';
import { DownloadIcon } from './icons';

export interface PreviewUnavailableLabels {
  noPreviewAvailable: string;
  downloadInstead: string;
}

interface PreviewUnavailableProps {
  labels: PreviewUnavailableLabels;
  /** Optional illustration above the message. Hosts without an asset render text only. */
  illustration?: ReactNode;
  /** When set, render a download button pointing at this object/blob URL. */
  downloadUrl?: string | null;
  /**
   * On-demand download handler. Used when the file was never prefetched (e.g. a
   * non-previewable type whose blob we deliberately skip downloading). Ignored
   * when `downloadUrl` is set.
   */
  onDownload?: () => void;
  /** Suggested file name for the download. */
  fileName?: string;
  /**
   * Background the fallback sits on. 'light' (default) = drawer preview panel
   * with a near-white background; 'dark' = full-screen preview modal with a
   * dark background, which needs light text for adequate contrast.
   */
  tone?: 'light' | 'dark';
}

/**
 * Fallback shown when a file type cannot be previewed inline across browsers
 * (anything that is not a PDF or image). Offers a download instead of relying
 * on browser-native rendering, which silently downloads in Firefox/Safari.
 */
export function PreviewUnavailable({
  labels,
  illustration,
  downloadUrl,
  onDownload,
  fileName,
  tone = 'light',
}: PreviewUnavailableProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {illustration && (
        <div className="bg-neutral-0 shadow-elevation-1 flex size-[100px] items-center justify-center rounded-3xl">
          {illustration}
        </div>
      )}
      <p
        className={cn(
          'max-w-[346px] text-base font-medium leading-[22px]',
          tone === 'dark' ? 'text-neutral-0' : 'text-neutral-900',
        )}
      >
        {labels.noPreviewAvailable}
      </p>
      {downloadUrl ? (
        <Button asChild variant="primary" size="sm">
          <a href={downloadUrl} download={fileName}>
            <DownloadIcon className="size-4" />
            {labels.downloadInstead}
          </a>
        </Button>
      ) : onDownload ? (
        <Button variant="primary" size="sm" onClick={onDownload}>
          <DownloadIcon className="size-4" />
          {labels.downloadInstead}
        </Button>
      ) : null}
    </div>
  );
}
