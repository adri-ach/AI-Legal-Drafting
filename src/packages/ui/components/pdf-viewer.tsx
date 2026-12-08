import { useCallback, useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { cn } from '../lib/cn';
import { withPdfPasswordPrompt, type PdfPasswordHandler } from './pdf-password';

// react-pdf needs its worker. `new URL(..., import.meta.url)` lets each consuming
// app's bundler emit a hashed, self-contained worker asset — no public-dir copy
// step and no CDN dependency.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export interface PdfDimensions {
  originalWidth: number;
  originalHeight: number;
  displayWidth: number;
  displayHeight: number;
}

export interface PdfViewerLabels {
  loading: string;
  errorLoading: string;
}

interface PdfViewerProps {
  file: Blob | string | null;
  labels: PdfViewerLabels;
  className?: string;
  /** 'stacked' renders every page top-to-bottom (default). 'paged' renders only currentPage. */
  mode?: 'stacked' | 'paged';
  /** 1-indexed. Required when mode='paged'. */
  currentPage?: number;
  /** Multiplier applied to each <Page>. Default 1. */
  scale?: number;
  onLoadSuccess?: (info: { numPages: number }) => void;
  onPassword?: PdfPasswordHandler;
  /** Called when the user cancels the built-in password prompt (e.g. to close the host). */
  onPasswordCancel?: () => void;
  onPageLoadSuccess?: (dims: PdfDimensions) => void;
  /** Fires (stacked mode only) when the page that occupies the majority of the viewport changes. */
  onVisiblePageChange?: (page: number) => void;
  /** Forwarded to the scrollable container (used by ESign for scroll-anchor math). */
  scrollContainerRef?: React.Ref<HTMLDivElement>;
  /** Forwarded to the relative page-wrapper so absolute overlays anchor to the page. */
  pageRef?: React.Ref<HTMLDivElement>;
  /** Overlay slot rendered inside the page-wrapper, on top of the Page. */
  children?: React.ReactNode;
}

export function PdfViewer({
  file,
  labels,
  className,
  mode = 'stacked',
  currentPage = 1,
  scale = 1,
  onLoadSuccess,
  onPassword,
  onPasswordCancel,
  onPageLoadSuccess,
  onVisiblePageChange,
  scrollContainerRef,
  pageRef,
  children,
}: PdfViewerProps) {
  const [numPages, setNumPages] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollRootRef = useRef<HTMLDivElement | null>(null);
  const pageEntriesRef = useRef<Map<number, HTMLDivElement>>(new Map());

  const handleContainerRef = useCallback(
    (node: HTMLDivElement | null) => {
      scrollRootRef.current = node;
      if (typeof scrollContainerRef === 'function') {
        scrollContainerRef(node);
      } else if (scrollContainerRef != null) {
        (scrollContainerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
      if (node) setContainerWidth(node.clientWidth);
    },
    [scrollContainerRef],
  );

  const registerPageRef = useCallback(
    (pageNumber: number) => (node: HTMLDivElement | null) => {
      const map = pageEntriesRef.current;
      if (node) {
        map.set(pageNumber, node);
      } else {
        map.delete(pageNumber);
      }
    },
    [],
  );

  useEffect(() => {
    const node = scrollRootRef.current;
    if (!node) return;
    const ro = new ResizeObserver(() => setContainerWidth(node.clientWidth));
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== 'stacked' || !onVisiblePageChange || numPages === 0) return;

    let activePage = 1;
    const ratios = new Map<number, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const pageAttr = (entry.target as HTMLElement).dataset.page;
          if (!pageAttr) continue;
          ratios.set(Number(pageAttr), entry.intersectionRatio);
        }
        let best = activePage;
        let bestRatio = -1;
        for (const [page, ratio] of ratios) {
          if (ratio > bestRatio) {
            best = page;
            bestRatio = ratio;
          }
        }
        if (best !== activePage) {
          activePage = best;
          onVisiblePageChange(best);
        }
      },
      { root: null, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    for (const node of pageEntriesRef.current.values()) observer.observe(node);
    return () => observer.disconnect();
  }, [mode, numPages, onVisiblePageChange]);

  const handleLoadSuccess = useCallback(
    ({ numPages: n }: { numPages: number }) => {
      setNumPages(n);
      onLoadSuccess?.({ numPages: n });
    },
    [onLoadSuccess],
  );

  const handlePageLoadSuccess = useCallback(
    (page: { originalWidth: number; originalHeight: number; width: number; height: number }) => {
      onPageLoadSuccess?.({
        originalWidth: page.originalWidth,
        originalHeight: page.originalHeight,
        displayWidth: page.width,
        displayHeight: page.height,
      });
    },
    [onPageLoadSuccess],
  );

  // react-pdf's built-in password prompt re-loops forever when cancelled. Always
  // route through our non-looping handler: an explicit onPassword (which captures
  // the password for signing/stamping) or the safe default that just opens the PDF.
  const documentOnPassword: PdfPasswordHandler =
    onPassword ?? ((callback, reason) => withPdfPasswordPrompt(reason, callback, onPasswordCancel));

  if (!file) return null;

  const pageWidth = containerWidth > 0 ? containerWidth - 32 : undefined;
  const sharedPageProps = {
    width: pageWidth,
    scale,
    onLoadSuccess: handlePageLoadSuccess,
    renderTextLayer: false as const,
    renderAnnotationLayer: false as const,
  };

  return (
    <div
      ref={handleContainerRef}
      className={cn('flex h-full w-full flex-col items-center overflow-auto p-4', className)}
    >
      <Document
        file={file}
        onLoadSuccess={handleLoadSuccess}
        onPassword={documentOnPassword}
        loading={<p className="text-[13px] text-neutral-500">{labels.loading}</p>}
        error={<p className="text-error-500 text-[13px]">{labels.errorLoading}</p>}
      >
        <div ref={pageRef} className="relative">
          {mode === 'stacked'
            ? Array.from({ length: numPages }, (_, i) => (
                <div
                  key={`page_${i + 1}`}
                  ref={registerPageRef(i + 1)}
                  data-page={i + 1}
                  className="mb-2"
                >
                  <Page pageNumber={i + 1} className="shadow-elevation-1" {...sharedPageProps} />
                </div>
              ))
            : numPages > 0 && <Page pageNumber={currentPage} {...sharedPageProps} />}
          {children}
        </div>
      </Document>
    </div>
  );
}
