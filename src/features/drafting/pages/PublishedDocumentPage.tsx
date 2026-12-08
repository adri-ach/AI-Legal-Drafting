import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Printer,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  FilePdfIcon,
  MAX_SCALE,
  MIN_SCALE,
  ZOOM_STEP,
  cn,
  type PdfDimensions,
} from '@business-control-ui/ui';
import {
  DownloadIcon,
  EMeteraiFlatIcon,
  ESignatureFlatIcon,
  PdfPreviewPane,
  StampPlacement,
} from '@business-control-ui/document-actions';
import { PAGE_SIZE } from '../components/document/paper';
import { ShareDialog } from '../components/share/ShareDialog';
import { draftTemplate } from '../template-definition';
import { useDraftingLanguage } from '../i18n';
import { exportPdf, pdfBlob, pdfPageCount, printPdf } from '../pdf';
import { usePreviewCopy } from '../preview-i18n';
import { listFiles, pdfFileName } from '../repository';
import { useShareCopy } from '../share-i18n';
import { MOCK_AUTHOR, useDraftingStore } from '../store';

/** PdfPreviewPane lays pages out at 570px; the design's page is 766px wide at 100%. */
const PAGE_FIT = 766 / 570;
/** Gap PdfViewer leaves under each stacked page (`mb-2`). */
const PAGE_GAP = 8;
const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2].filter(
  (value) => value >= MIN_SCALE && value <= MAX_SCALE,
);

/**
 * The published document's preview page (route `/drafts/$draftId/pdf`), refined to the
 * Document Automation "Dialog" design: a dark backdrop with the header (close, file type,
 * name, e-Sign / e-Meterai, Share), every page scrolling under a floating toolbar (page
 * indicator, download, print, zoom), and previous / next buttons that step through the
 * other published PDFs in the same folder. The document goes through the same
 * PdfPreviewPane as the rest of the product, so it reads the real PDF the publish produced.
 */
export function PublishedDocumentPage({ draftId }: { draftId: string }) {
  const { copy: base } = useDraftingLanguage();
  const { copy } = useShareCopy();
  const { copy: previewCopy } = usePreviewCopy();
  const navigate = useNavigate();
  const drafts = useDraftingStore((s) => s.drafts);
  const draft = drafts[draftId];
  const template = draftTemplate(draft, useDraftingStore.getState().templateDefinitions);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [scale, setScale] = useState(1);
  const [dims, setDims] = useState<PdfDimensions | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const file = useMemo(
    () => (draft && template ? pdfBlob(template, draft) : null),
    [draft, template],
  );
  const pageCount = useMemo(
    () => (draft && template ? pdfPageCount(template, draft) : 0),
    [draft, template],
  );
  // Previous / next step through the published PDFs listed alongside this one.
  const siblings = useMemo(
    () =>
      draft
        ? listFiles(draft.folderId, drafts).filter((row) => row.opens === 'pdf' && row.draftId)
        : [],
    [draft, drafts],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => setPageInput(String(page)), [page]);

  // The page indicator follows the scroll: the current page is the one crossing the
  // viewer's upper third. Scroll events don't bubble, so listen in the capture phase.
  useEffect(() => {
    const root = viewerRef.current;
    if (!root) return;
    const onScroll = () => {
      const line = root.getBoundingClientRect().top + root.clientHeight / 3;
      const pages = root.querySelectorAll<HTMLElement>('[data-page]');
      for (const node of pages) {
        const rect = node.getBoundingClientRect();
        if (rect.top <= line && rect.bottom >= line) {
          setPage(Number(node.dataset.page));
          return;
        }
      }
    };
    root.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => root.removeEventListener('scroll', onScroll, { capture: true });
  }, [draftId]);

  if (!draft || !template) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-neutral-600">
        {base.draftNotFound}
      </div>
    );
  }
  const pdfName = pdfFileName(draft.published ?? draft);
  // Stamps are absolute boxes on one page; stacked pages share one overlay layer, so each
  // box is pushed down by the pages (and gaps) above it.
  const boxes = draft.stamp?.boxes ?? [];
  const stampScale = dims ? dims.displayWidth / PAGE_SIZE.width : 1;
  const pageHeight = dims?.displayHeight ?? PAGE_SIZE.height;
  const index = siblings.findIndex((row) => row.draftId === draftId);
  const previous = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 ? siblings[index + 1] : undefined;

  const close = () => void navigate({ to: '/drafts' });
  const toSign = () => void navigate({ to: '/drafts/$draftId/sign', params: { draftId } });
  const toStamp = () => void navigate({ to: '/drafts/$draftId/stamp', params: { draftId } });
  const toFile = (id: string) =>
    void navigate({ to: '/drafts/$draftId/pdf', params: { draftId: id } });
  const download = () => exportPdf(template, draft, draft.published?.name ?? draft.name);
  const zoomIn = () => setScale((s) => Math.min(MAX_SCALE, Number((s + ZOOM_STEP).toFixed(2))));
  const zoomOut = () => setScale((s) => Math.max(MIN_SCALE, Number((s - ZOOM_STEP).toFixed(2))));

  const commitPage = () => {
    const target = Number(pageInput);
    if (!Number.isInteger(target) || target < 1 || target > pageCount) {
      setPageInput(String(page));
      return;
    }
    setPage(target);
    viewerRef.current
      ?.querySelector<HTMLElement>(`[data-page="${target}"]`)
      ?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  return (
    <div className="flex h-screen flex-col bg-[#1f1f21] text-neutral-800">
      {/* Figma "Header - Preview Page". */}
      <header className="flex shrink-0 items-center gap-4 px-6 py-3">
        <button
          type="button"
          aria-label={previewCopy.closePreview}
          onClick={close}
          className="grid size-8 shrink-0 place-items-center rounded-sm text-[#e8ebed] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
        <FilePdfIcon className="text-error-500 size-6 shrink-0" aria-hidden="true" />
        <h1 className="min-w-0 flex-1 truncate text-lg font-medium leading-8 text-[#e8ebed]">
          {pdfName}
        </h1>
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex items-center gap-2">
            <HeaderAction
              icon={<ESignatureFlatIcon aria-hidden="true" className="size-4" />}
              onClick={toSign}
            >
              {copy.actionEsign}
            </HeaderAction>
            <HeaderAction
              icon={<EMeteraiFlatIcon aria-hidden="true" className="size-4" />}
              onClick={toStamp}
            >
              {copy.actionEmeterai}
            </HeaderAction>
          </div>
          <div className="h-6 w-0.5 shrink-0 bg-[#404040]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="bg-brand-accent flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <Share2 aria-hidden="true" className="size-4" />
            {copy.share}
          </button>
        </div>
      </header>

      <div ref={viewerRef} className="relative flex min-h-0 flex-1 overflow-hidden">
        <PdfPreviewPane
          file={file}
          mode="stacked"
          currentPage={page}
          onPageChange={setPage}
          scale={scale * PAGE_FIT}
          onScaleChange={(value) => setScale(value / PAGE_FIT)}
          showToolbar={false}
          onDimensionsChange={setDims}
          className="bg-transparent"
          scrollClassName="pb-[112px] pt-[88px]"
          overlay={boxes.map((box) => (
            <StampPlacement
              key={box.id}
              position={{
                ...box,
                x: box.x * stampScale,
                y: box.y * stampScale + box.page * (pageHeight + PAGE_GAP),
                width: box.width * stampScale,
                height: box.height * stampScale,
              }}
              bounds={{
                width: dims?.displayWidth ?? PAGE_SIZE.width,
                height: (pageHeight + PAGE_GAP) * Math.max(pageCount, 1),
              }}
              onPositionChange={() => undefined}
              onDelete={() => undefined}
              readOnly
            />
          ))}
        />

        {/* Figma "Floating toolbar". */}
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-[rgba(51,51,54,0.96)] py-2 pl-6 pr-4 shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-2 text-sm font-medium text-[#e8ebed]">
              <span>{previewCopy.page}</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label={previewCopy.page}
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value.replace(/\D/g, ''))}
                onFocus={(event) => event.currentTarget.select()}
                onBlur={commitPage}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.currentTarget.blur();
                }}
                style={{
                  width: `calc(${Math.max(pageInput.length, 1)}ch + 22px)`,
                }}
                className="h-7 rounded-md border border-white/40 bg-transparent px-2.5 text-center text-sm tabular-nums text-[#e8ebed] outline-none transition-colors hover:border-white/60 focus-visible:border-white"
              />
              <span className="text-[rgba(232,235,237,0.7)]">/</span>
              <span className="text-[rgba(232,235,237,0.7)]">{pageCount}</span>
            </div>
            <div className="h-5 w-px bg-white/20" aria-hidden="true" />
            <ToolbarIcon
              icon={<DownloadIcon className="size-5" />}
              label={previewCopy.download}
              onClick={download}
            />
            <ToolbarIcon
              icon={<Printer className="size-5" />}
              label={previewCopy.print}
              onClick={() => printPdf(template, draft)}
            />
            <div className="h-5 w-px bg-white/20" aria-hidden="true" />
            <ToolbarIcon
              icon={<ZoomOut className="size-5" />}
              label={previewCopy.zoomOut}
              onClick={zoomOut}
              disabled={scale <= MIN_SCALE}
            />
            <ZoomMenu label={previewCopy.zoomLevel} scale={scale} onSelect={setScale} />
            <ToolbarIcon
              icon={<ZoomIn className="size-5" />}
              label={previewCopy.zoomIn}
              onClick={zoomIn}
              disabled={scale >= MAX_SCALE}
            />
          </div>
        </div>

        {previous?.draftId && (
          <FileStepButton
            side="left"
            label={previewCopy.previousFile}
            onClick={() => toFile(previous.draftId!)}
          />
        )}
        {next?.draftId && (
          <FileStepButton
            side="right"
            label={previewCopy.nextFile}
            onClick={() => toFile(next.draftId!)}
          />
        )}
      </div>

      {shareOpen && (
        <ShareDialog
          open
          draft={draft}
          ownerName={MOCK_AUTHOR}
          onOpenChange={setShareOpen}
          notify={setToast}
        />
      )}

      {toast && (
        <div
          role="status"
          className="shadow-elevation-2 fixed bottom-6 left-1/2 z-[var(--z-toast)] flex -translate-x-1/2 items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm text-white"
        >
          <CheckCircle2 aria-hidden="true" className="text-success-500 size-4" />
          {toast}
        </div>
      )}
    </div>
  );
}

/** Zoom level with a chevron that opens the preset zoom levels (Figma "Zoom level"). */
function ZoomMenu({
  label,
  scale,
  onSelect,
}: {
  label: string;
  scale: number;
  onSelect: (scale: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded-full px-1 py-1 text-sm font-medium tabular-nums text-[#e8ebed] transition-colors hover:bg-white/10"
      >
        {Math.round(scale * 100)}%
        <ChevronDown aria-hidden="true" className="size-4" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute left-1/2 top-full mt-2 flex min-w-24 -translate-x-1/2 flex-col rounded-lg bg-[rgba(51,51,54,0.98)] py-1 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
        >
          {ZOOM_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={value === scale}
              onClick={() => {
                onSelect(value);
                setOpen(false);
              }}
              className={cn(
                'px-4 py-1.5 text-left text-sm tabular-nums text-[#e8ebed] hover:bg-white/10',
                value === scale && 'font-semibold',
              )}
            >
              {Math.round(value * 100)}%
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Round previous / next file button pinned to the side of the preview. */
function FileStepButton({
  side,
  label,
  onClick,
}: {
  side: 'left' | 'right';
  label: string;
  onClick: () => void;
}) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'absolute top-1/2 z-10 grid size-14 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-white/35 bg-[rgba(31,31,33,0.8)] text-white transition-colors hover:bg-[rgba(31,31,33,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
        side === 'left' ? 'left-10' : 'right-10',
      )}
    >
      <Icon aria-hidden="true" className="size-6" />
    </button>
  );
}

/** White-on-dark outlined header action, mirroring the Figma "Button Outlined / inverse". */
function HeaderAction({
  icon,
  onClick,
  children,
}: {
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 shrink-0 items-center gap-2 rounded-full border border-white/40 px-4 text-sm font-medium text-[#e8ebed] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
    >
      {icon}
      {children}
    </button>
  );
}

/** Icon-only toolbar button on the dark floating toolbar. */
function ToolbarIcon({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid shrink-0 place-items-center rounded-full p-1.5 text-[#e8ebed] transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {icon}
    </button>
  );
}
