import { useEffect, useRef } from 'react';
import {
  ChevronRightIcon,
  DownloadIcon,
  PrintIcon,
  ResetZoomIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './icons';

export const MIN_SCALE = 0.4;
export const MAX_SCALE = 3;
export const ZOOM_STEP = 0.2;

export interface PdfPreviewToolbarLabels {
  pageLabel: string;
  pageInputHint?: string;
  previousPage: string;
  nextPage: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  download?: string;
  print?: string;
}

interface PdfPreviewToolbarProps {
  currentPage: number;
  numPages: number;
  scale: number;
  labels: PdfPreviewToolbarLabels;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  /** When provided (paged/placement mode), renders a prev/next chevron flanking the page indicator. */
  onPrevPage?: () => void;
  onNextPage?: () => void;
  onPageChange?: (page: number) => void;
  /** Pin to the top-center instead of the bottom (lightbox preview). */
  placement?: 'top' | 'bottom';
  /** When provided, render a download / print button between the page and zoom controls. */
  onDownload?: () => void;
  onPrint?: () => void;
}

export function PdfPreviewToolbar({
  currentPage,
  numPages,
  scale,
  labels,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onPrevPage,
  onNextPage,
  onPageChange,
  placement = 'bottom',
  onDownload,
  onPrint,
}: PdfPreviewToolbarProps) {
  const hasPageNav = onPrevPage != null && onNextPage != null;
  const pageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      const input = pageInputRef.current;
      if (!input || event.key !== 'Escape' || event.target !== input) return;
      event.preventDefault();
      event.stopPropagation();
      input.value = String(currentPage);
      input.blur();
    };
    // Radix dialogs dismiss during document capture, before React input handlers.
    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [currentPage]);

  if (placement === 'top') {
    const iconButton =
      'flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1.5 text-[#e8ebed] transition-colors hover:bg-white/10 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';
    return (
      <div className="absolute left-1/2 top-4 z-[9999] flex -translate-x-1/2 items-center gap-4 overflow-clip rounded-full bg-[rgba(51,51,54,0.96)] py-2 pl-6 pr-4 shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-[#e8ebed]">
          <span>{labels.pageLabel}</span>
          {onPageChange ? (
            <input
              key={`${currentPage}-${numPages}`}
              ref={pageInputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label={labels.pageLabel}
              title={labels.pageInputHint}
              defaultValue={currentPage}
              disabled={numPages <= 1}
              onFocus={(event) => event.currentTarget.select()}
              onBlur={(event) => {
                const value = event.currentTarget.value.trim();
                const page = Number(value);
                event.currentTarget.value = String(currentPage);
                if (
                  /^[0-9]+$/.test(value) &&
                  Number.isSafeInteger(page) &&
                  page >= 1 &&
                  page <= numPages &&
                  page !== currentPage
                ) {
                  onPageChange(page);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.stopPropagation();
                  event.currentTarget.blur();
                }
              }}
              className="h-7 w-[30px] rounded-md border border-white/40 bg-transparent px-0 text-center text-sm font-medium tabular-nums text-[#e8ebed] outline-none transition-colors focus-visible:border-white disabled:cursor-default"
            />
          ) : (
            <span className="rounded-md border border-white/40 px-2.5 py-1">{currentPage}</span>
          )}
          <span className="text-[rgba(232,235,237,0.7)]">/</span>
          <span className="text-[rgba(232,235,237,0.7)]">{numPages || 1}</span>
        </div>
        <div className="h-5 w-px bg-white/20" />
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            aria-label={labels.download}
            className={iconButton}
          >
            <DownloadIcon className="size-5" />
          </button>
        )}
        {onPrint && (
          <button type="button" onClick={onPrint} aria-label={labels.print} className={iconButton}>
            <PrintIcon className="size-5" />
          </button>
        )}
        {(onDownload || onPrint) && <div className="h-5 w-px bg-white/20" />}
        <button
          type="button"
          onClick={onZoomOut}
          disabled={scale <= MIN_SCALE}
          aria-label={labels.zoomOut}
          className={iconButton}
        >
          <ZoomOutIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={onResetZoom}
          aria-label={labels.resetZoom}
          className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-sm font-medium text-[#e8ebed]"
        >
          {Math.round(scale * 100)}%
          <ChevronRightIcon className="size-4 rotate-90" />
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          disabled={scale >= MAX_SCALE}
          aria-label={labels.zoomIn}
          className={iconButton}
        >
          <ZoomInIcon className="size-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="absolute bottom-[30px] left-1/2 z-[9999] -translate-x-1/2 rounded-full bg-black/70">
      <div className="flex items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-2 whitespace-nowrap py-2 text-base font-medium leading-[22px] tracking-[0.15px] text-neutral-100 sm:gap-3">
          {hasPageNav && (
            <button
              type="button"
              onClick={onPrevPage}
              disabled={currentPage <= 1}
              aria-label={labels.previousPage}
              className="cursor-pointer text-white/90 transition-colors hover:text-white disabled:opacity-30 disabled:hover:text-white/90"
            >
              <ChevronRightIcon className="size-5 rotate-180" />
            </button>
          )}
          <span>{labels.pageLabel}</span>
          <div className="flex items-center gap-2">
            {onPageChange ? (
              <input
                key={`${currentPage}-${numPages}`}
                ref={pageInputRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label={labels.pageLabel}
                title={labels.pageInputHint}
                defaultValue={currentPage}
                disabled={numPages <= 1}
                onFocus={(event) => event.currentTarget.select()}
                onBlur={(event) => {
                  const value = event.currentTarget.value.trim();
                  const page = Number(value);
                  event.currentTarget.value = String(currentPage);
                  if (
                    /^[0-9]+$/.test(value) &&
                    Number.isSafeInteger(page) &&
                    page >= 1 &&
                    page <= numPages &&
                    page !== currentPage
                  ) {
                    onPageChange(page);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    event.stopPropagation();
                    event.currentTarget.blur();
                  }
                }}
                className="h-8 w-12 rounded-md border border-white/30 bg-white/10 px-1 text-center text-base tabular-nums text-white outline-none transition-colors hover:border-white/60 focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/50 disabled:cursor-default disabled:opacity-50"
              />
            ) : (
              <span>{currentPage}</span>
            )}
            <span>/</span>
            <span>{numPages || 1}</span>
          </div>
          {hasPageNav && (
            <button
              type="button"
              onClick={onNextPage}
              disabled={currentPage >= numPages}
              aria-label={labels.nextPage}
              className="cursor-pointer text-white/90 transition-colors hover:text-white disabled:opacity-30 disabled:hover:text-white/90"
            >
              <ChevronRightIcon className="size-5" />
            </button>
          )}
        </div>
        <div className="h-6 w-px bg-white/20" />
        {(onDownload || onPrint) && (
          <>
            <div className="flex items-center gap-3 py-3">
              {onDownload && (
                <button
                  type="button"
                  onClick={onDownload}
                  aria-label={labels.download}
                  className="cursor-pointer text-white/90 transition-colors hover:text-white"
                >
                  <DownloadIcon className="size-6" />
                </button>
              )}
              {onPrint && (
                <button
                  type="button"
                  onClick={onPrint}
                  aria-label={labels.print}
                  className="cursor-pointer text-white/90 transition-colors hover:text-white"
                >
                  <PrintIcon className="size-6" />
                </button>
              )}
            </div>
            <div className="h-6 w-px bg-white/20" />
          </>
        )}
        <div className="flex items-center gap-3 py-3">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={scale <= MIN_SCALE}
            aria-label={labels.zoomOut}
            className="cursor-pointer text-white/90 transition-colors hover:text-white disabled:opacity-30 disabled:hover:text-white/90"
          >
            <ZoomOutIcon className="size-6" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            disabled={scale === 1}
            aria-label={labels.resetZoom}
            className="cursor-pointer text-white/90 transition-colors hover:text-white disabled:opacity-30 disabled:hover:text-white/90"
          >
            <ResetZoomIcon className="size-6" />
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={scale >= MAX_SCALE}
            aria-label={labels.zoomIn}
            className="cursor-pointer text-white/90 transition-colors hover:text-white disabled:opacity-30 disabled:hover:text-white/90"
          >
            <ZoomInIcon className="size-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
