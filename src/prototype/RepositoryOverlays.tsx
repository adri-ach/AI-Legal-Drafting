import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Pencil, Share2, X } from 'lucide-react';
import {
  DocumentActionsProvider,
  DocumentUploadDialog,
  EMeteraiFlatIcon,
  ESignatureFlatIcon,
  PdfPreviewPane,
  type DocumentActionsConfig,
  type DocumentUploadStrategy,
} from '@business-control-ui/document-actions';
import { FilePdfIcon, FileWordIcon } from '@business-control-ui/ui';
import { usePrototypeStore } from './prototype-store';
import { sampleDocument } from './sample-document';
import type { RepositoryDocument } from './RepositoryViews';

/** The shared upload dialog, with a mocked upload. Clicking the dropzone adds a sample file. */
export function UploadOverlay({
  open,
  onOpenChange,
  onUploaded,
  onToast,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: (documents: RepositoryDocument[]) => void;
  onToast: (message: string) => void;
}) {
  const [sample, setSample] = useState<File[]>();
  const uploaded = useRef<RepositoryDocument[]>([]);

  useEffect(() => {
    if (!open) {
      setSample(undefined);
      return;
    }
    // Capture on window, so the click never reaches the dropzone and no file picker opens.
    const addSample = (event: MouseEvent) => {
      const target = event.target as Element;
      const input = target.closest('[role="dialog"]')?.querySelector('input[type="file"]');
      if (!input?.parentElement?.contains(target)) return;
      event.preventDefault();
      event.stopPropagation();
      const kind = usePrototypeStore.getState().sampleDocx ? 'docx' : 'pdf';
      setSample([new File([sampleDocument()], `Perjanjian_Jasa.${kind}`)]);
    };
    window.addEventListener('click', addSample, true);
    return () => window.removeEventListener('click', addSample, true);
  }, [open]);

  const strategy = useMemo<DocumentUploadStrategy>(
    () => ({
      isReady: true,
      uploadFile: async (file) => {
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        uploaded.current.push({ name: file.name, file, uploadedAt: new Date() });
        return {};
      },
      onUploadSuccess: () => {
        onUploaded(uploaded.current);
        uploaded.current = [];
      },
    }),
    [onUploaded],
  );

  // The dialog only asks its host for toasts; the rest of the config is never read here.
  const config = useMemo(
    () =>
      ({
        toast: { success: onToast, error: onToast },
        documentApi: {},
        queryKeys: { documentDetail: (id: string) => ['prototype-document', id] },
      }) as unknown as DocumentActionsConfig,
    [onToast],
  );

  return (
    <DocumentActionsProvider config={config}>
      <DocumentUploadDialog
        open={open}
        onOpenChange={onOpenChange}
        strategy={strategy}
        initialFiles={sample}
      />
    </DocumentActionsProvider>
  );
}

const ACTION =
  'flex h-9 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-medium text-white hover:bg-white/10';
const ARROW =
  'absolute top-1/2 z-10 flex size-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white disabled:opacity-30';

function HeaderAction({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <button type="button" className={ACTION}>
      {icon}
      {children}
    </button>
  );
}

/** Full-screen preview from the frames; Word files also get an Edit menu button. */
export function PreviewOverlay({
  documents,
  index,
  onIndexChange,
  onClose,
}: {
  documents: RepositoryDocument[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const doc = documents[index];
  const isPdf = /\.pdf$/i.test(doc.name);
  const Icon = isPdf ? FilePdfIcon : FileWordIcon;
  const [page, setPage] = useState(1);
  // A real PDF dropped on the dialog is shown as it is; anything else uses the sample.
  const file = useMemo(
    () => (isPdf && doc.file.size > 0 ? doc.file : sampleDocument()),
    [doc, isPdf],
  );

  useEffect(() => {
    setPage(1);
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const download = () => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.name.replace(/\.docx?$/i, '.pdf');
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-label={doc.name}
      className="fixed inset-0 z-50 flex flex-col bg-neutral-950/90"
    >
      <header className="flex shrink-0 items-center gap-4 px-6 py-3">
        <button type="button" aria-label="Close preview" onClick={onClose} className="text-white">
          <X className="size-6" aria-hidden />
        </button>
        <Icon className="size-6 shrink-0" aria-hidden />
        <h1 className="min-w-0 flex-1 truncate text-lg font-medium text-white">{doc.name}</h1>
        <div className="flex shrink-0 items-center gap-2">
          <HeaderAction icon={<ESignatureFlatIcon className="size-4" aria-hidden />}>
            e-Sign
          </HeaderAction>
          <HeaderAction icon={<EMeteraiFlatIcon className="size-4" aria-hidden />}>
            e-Materai
          </HeaderAction>
          <span className="mx-2 h-6 w-0.5 bg-white/20" aria-hidden />
          {!isPdf && (
            <HeaderAction icon={<Pencil className="size-4" aria-hidden />}>
              Edit
              <ChevronDown className="size-4" aria-hidden />
            </HeaderAction>
          )}
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-full bg-[#005cff] px-4 text-sm font-medium text-white"
          >
            <Share2 className="size-4" aria-hidden />
            Share
          </button>
        </div>
      </header>
      <div className="relative flex min-h-0 flex-1">
        <button
          type="button"
          aria-label="Previous document"
          disabled={index === 0}
          onClick={() => onIndexChange(index - 1)}
          className={`${ARROW} left-10`}
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <PdfPreviewPane
          file={file}
          mode="stacked"
          currentPage={page}
          onPageChange={setPage}
          toolbarPlacement="top"
          onDownload={download}
          onPrint={() => window.print()}
          className="bg-transparent"
        />
        <button
          type="button"
          aria-label="Next document"
          disabled={index === documents.length - 1}
          onClick={() => onIndexChange(index + 1)}
          className={`${ARROW} right-10`}
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>
    </div>
  );
}
