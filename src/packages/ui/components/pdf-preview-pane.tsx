import { useCallback, useRef, useState, type ReactNode, type Ref } from 'react';
import { cn } from '../lib/cn';
import { PdfViewer, type PdfDimensions, type PdfViewerLabels } from './pdf-viewer';
import {
  MAX_SCALE,
  MIN_SCALE,
  PdfPreviewToolbar,
  ZOOM_STEP,
  type PdfPreviewToolbarLabels,
} from './pdf-preview-toolbar';
import type { PdfPasswordHandler } from './pdf-password';

const BASE_WIDTH = 570;

export type PdfPreviewLabels = PdfViewerLabels & PdfPreviewToolbarLabels;

type PdfPreviewPaneProps = {
  file: Blob | string | null;
  labels: PdfPreviewLabels;
  /** 'stacked' scrolls every page (default, read-only preview). 'paged' shows one page
   *  at a time (e-sign/e-materai placement, where overlays anchor to a single page). */
  mode?: 'stacked' | 'paged';
  onDimensionsChange?: (dims: PdfDimensions) => void;
  /** Fires whenever zoom changes. Callers with absolute-px overlays (placement mode)
   *  use this to rescale existing overlay positions by nextScale/prevScale. When `scale`
   *  is controlled this is also the setter the pane uses to ask the host to change it. */
  onScaleChange?: (nextScale: number, prevScale: number) => void;
  /** Zoom the pane opens at (and returns to on reset). Defaults to 1. Ignored when `scale` is set. */
  initialScale?: number;
  /** Controlled zoom. When omitted the pane owns its scale, seeded from `initialScale`. */
  scale?: number;
  /** Hide the built-in bottom zoom/page toolbar so the host can render its own chrome. */
  showToolbar?: boolean;
  /** Pin the toolbar to the top-center (lightbox preview) instead of the bottom. */
  toolbarPlacement?: 'top' | 'bottom';
  onDownload?: () => void;
  onPrint?: () => void;
  /** Page width in px at 100% zoom. Defaults to 570. */
  pageWidth?: number;
  onPassword?: PdfPasswordHandler;
  onPasswordCancel?: () => void;
  scrollContainerRef?: Ref<HTMLDivElement>;
  /** Overlay slot (e.g. signature/stamp placement boxes), anchored to the page. */
  overlay?: ReactNode;
  /** When provided (read-only mode), clicking the empty backdrop around the page fires it. */
  onBackdropClick?: () => void;
  /** Extra classes for the root (e.g. a dark backdrop) and the scrolling area (padding). */
  className?: string;
  scrollClassName?: string;
} & (
  | { currentPage?: undefined; onPageChange?: undefined }
  | { currentPage: number; onPageChange: (page: number) => void }
);

/**
 * Shared PDF preview container used by the read-only document preview, the expert portal's
 * project preview, and the e-sign/e-materai placement flows, so they all present the same
 * viewer chrome (zoom + page toolbar) instead of divergent implementations.
 *
 * Owns a non-scrolling `relative` shell: the page scrolls inside it while the
 * zoom/page toolbar is absolutely pinned to the bottom-center of the pane, so it
 * stays centered under the document and above any host footer (never overlapping).
 */
export function PdfPreviewPane({
  file,
  labels,
  mode = 'stacked',
  currentPage: controlledPage,
  onPageChange,
  onDimensionsChange,
  onScaleChange,
  initialScale = 1,
  scale: controlledScale,
  showToolbar = true,
  toolbarPlacement = 'bottom',
  onDownload,
  onPrint,
  pageWidth = BASE_WIDTH,
  onPassword,
  onPasswordCancel,
  scrollContainerRef,
  overlay,
  onBackdropClick,
  className,
  scrollClassName,
}: PdfPreviewPaneProps) {
  const [internalScale, setInternalScale] = useState(initialScale);
  const [numPages, setNumPages] = useState(0);
  const [uncontrolledPage, setUncontrolledPage] = useState(1);
  const backdropDownRef = useRef(false);
  const pagesRef = useRef<HTMLDivElement>(null);

  const isScaleControlled = controlledScale != null;
  const scale = isScaleControlled ? controlledScale : internalScale;

  const isControlled = onPageChange != null;
  const currentPage = isControlled ? controlledPage! : uncontrolledPage;

  const handlePageChange = (page: number) => {
    if (!Number.isInteger(page) || page < 1 || page > numPages) return;
    if (isControlled) onPageChange(page);
    else setUncontrolledPage(page);
    if (mode === 'stacked') {
      pagesRef.current
        ?.querySelector<HTMLElement>(`[data-page="${page}"]`)
        ?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  };

  const applyScale = useCallback(
    (updater: (prev: number) => number) => {
      const prev = scale;
      const next = updater(prev);
      if (next !== prev) {
        onScaleChange?.(next, prev);
        if (!isScaleControlled) setInternalScale(next);
      }
    },
    [scale, onScaleChange, isScaleControlled],
  );

  const handleZoomIn = useCallback(
    () => applyScale((s) => Math.min(MAX_SCALE, Number((s + ZOOM_STEP).toFixed(2)))),
    [applyScale],
  );
  const handleZoomOut = useCallback(
    () => applyScale((s) => Math.max(MIN_SCALE, Number((s - ZOOM_STEP).toFixed(2)))),
    [applyScale],
  );
  const handleResetZoom = useCallback(
    () => applyScale(() => initialScale),
    [applyScale, initialScale],
  );

  const handleLoadSuccess = useCallback(
    ({ numPages: n }: { numPages: number }) => {
      setNumPages(n);
      if (!isControlled) setUncontrolledPage(1);
    },
    [isControlled],
  );

  return (
    <div
      className={cn(
        'relative flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-[rgba(98,116,142,0.1)]',
        className,
      )}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 items-start justify-center overflow-auto px-8',
          toolbarPlacement === 'top' ? 'px-0 pb-8 pt-[104px]' : 'pb-28 pt-8',
          scrollClassName,
        )}
        onPointerDown={(e) => {
          backdropDownRef.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (onBackdropClick && backdropDownRef.current && e.target === e.currentTarget) {
            onBackdropClick();
          }
        }}
      >
        <div className="shrink-0" style={{ width: pageWidth * scale }}>
          <PdfViewer
            className="h-auto w-full"
            file={file}
            labels={labels}
            mode={mode}
            currentPage={currentPage}
            onLoadSuccess={handleLoadSuccess}
            onVisiblePageChange={isControlled ? undefined : setUncontrolledPage}
            onPageLoadSuccess={onDimensionsChange}
            onPassword={onPassword}
            onPasswordCancel={onPasswordCancel}
            scrollContainerRef={scrollContainerRef}
            pageRef={pagesRef}
          >
            {overlay}
          </PdfViewer>
        </div>
      </div>
      {showToolbar && (
        <PdfPreviewToolbar
          currentPage={currentPage}
          numPages={numPages}
          scale={scale}
          labels={labels}
          placement={toolbarPlacement}
          onDownload={onDownload}
          onPrint={onPrint}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetZoom={handleResetZoom}
          onPageChange={handlePageChange}
          onPrevPage={isControlled ? () => handlePageChange(currentPage - 1) : undefined}
          onNextPage={isControlled ? () => handlePageChange(currentPage + 1) : undefined}
        />
      )}
    </div>
  );
}
