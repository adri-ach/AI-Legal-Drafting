import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FilePenLine,
  FilePlus2,
  Pencil,
  Share2,
  X,
} from 'lucide-react';
import {
  EMeteraiFlatIcon,
  ESignatureFlatIcon,
  PdfPreviewPane,
} from '@business-control-ui/document-actions';
import {
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownRoot,
  DropdownTrigger,
  FileTypeIcon,
  getFileTypeCategory,
} from '@business-control-ui/ui';
import { DocxPreview } from '@/features/drafting/components/onboarding/DocxPreview';
import { GOVERNING_LAWS } from '@/features/drafting/fixtures/doc-types';
import {
  docTypeFromPrompt,
  fixtureTemplateId,
  setPendingTemplateUpload,
} from '@/features/drafting/onboarding';
import { useDraftingStore } from '@/features/drafting/store';
import { useHeaderStore } from '@/stores/header-store';
import type { VaultAction } from './vault/actions';
import { loadBlob } from './vault/files';
import type { VaultItem } from './vault/vault-store';

const ACTION =
  'flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-medium text-white hover:bg-white/10';
const ARROW =
  'absolute top-1/2 z-10 flex size-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white disabled:opacity-30';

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
    <button type="button" className={ACTION} onClick={onClick}>
      {icon}
      {children}
    </button>
  );
}

/** The Word preview's "More" menu. */
function MoreMenu({ onReview, onTemplate }: { onReview: () => void; onTemplate: () => void }) {
  return (
    <DropdownRoot modal={false}>
      <DropdownTrigger asChild>
        <button type="button" className={ACTION}>
          More
          <ChevronDown className="size-4" aria-hidden />
        </button>
      </DropdownTrigger>
      <DropdownPortal>
        <DropdownContent align="end" className="z-[60] min-w-[240px]">
          <DropdownItem onSelect={onReview}>
            <FilePenLine className="size-[18px] shrink-0" aria-hidden />
            Review document
          </DropdownItem>
          <DropdownItem onSelect={onTemplate}>
            <FilePlus2 className="size-[18px] shrink-0" aria-hidden />
            Make this as Draft Template
          </DropdownItem>
        </DropdownContent>
      </DropdownPortal>
    </DropdownRoot>
  );
}

/** `undefined` while loading, `null` when there is nothing to show. */
function useBlob(item: VaultItem) {
  const [loaded, setLoaded] = useState<{ item: VaultItem; blob: Blob | null }>();
  useEffect(() => {
    let cancelled = false;
    loadBlob(item)
      .catch(() => null)
      .then((blob) => !cancelled && setLoaded({ item, blob }));
    return () => {
      cancelled = true;
    };
  }, [item]);
  return loaded?.item === item ? loaded.blob : undefined;
}

function ImagePreview({ blob, name }: { blob: Blob; name: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-8">
      {url && <img src={url} alt={name} className="max-h-full max-w-full object-contain" />}
    </div>
  );
}

function PreviewBody({ item, onDownload }: { item: VaultItem; onDownload: () => void }) {
  const blob = useBlob(item);
  const [page, setPage] = useState(1);
  const category = getFileTypeCategory(item.name);
  const word = useMemo(
    () => (blob && category === 'word' ? new File([blob], item.name) : null),
    [blob, category, item.name],
  );

  if (blob === undefined) {
    return <p className="m-auto text-sm text-white">Loading preview…</p>;
  }
  if (blob && category === 'pdf') {
    return (
      <PdfPreviewPane
        file={blob}
        mode="stacked"
        currentPage={page}
        onPageChange={setPage}
        toolbarPlacement="top"
        onDownload={onDownload}
        onPrint={() => window.print()}
        className="bg-transparent"
      />
    );
  }
  if (blob && category === 'image') return <ImagePreview blob={blob} name={item.name} />;
  if (word) {
    return (
      <div className="mx-auto min-h-0 w-full max-w-4xl flex-1 overflow-hidden bg-neutral-100">
        <DocxPreview file={word} />
      </div>
    );
  }
  return (
    <div className="m-auto flex flex-col items-center gap-3 text-white">
      <FileTypeIcon fileName={item.name} className="size-12" aria-hidden />
      <p className="text-sm">Preview is not available for this file.</p>
      {blob && (
        <button type="button" className={ACTION} onClick={onDownload}>
          <Download className="size-4" aria-hidden />
          Download
        </button>
      )}
    </div>
  );
}

/** Full-screen preview from the frames; Word files also get Edit and More buttons. */
export function PreviewOverlay({
  documents,
  index,
  onIndexChange,
  onAction,
  onClose,
}: {
  documents: VaultItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onAction: (action: VaultAction) => void;
  onClose: () => void;
}) {
  const item = documents[index];
  const navigate = useNavigate();
  const isWord = getFileTypeCategory(item.name) === 'word';
  const unavailable = (feature: string) => () => onAction({ type: 'unavailable', feature });
  const download = () => onAction({ type: 'download', items: [item] });
  const activeCompany = useHeaderStore((s) => s.activeCompany);

  // The editor can't open an arbitrary .docx yet: the review runs on a draft of the matching
  // document type, named after the file.
  const review = () => {
    const docTypeId = docTypeFromPrompt(item.name.replace(/_/g, ' '));
    const draftId = useDraftingStore.getState().createDraft(
      {
        docTypeId,
        templateId: fixtureTemplateId(docTypeId),
        language: 'id',
        governingLaw: GOVERNING_LAWS[0],
      },
      {
        companyBase: activeCompany
          ? { businessName: activeCompany.name, npwp: activeCompany.npwp }
          : {},
        name: item.name.replace(/\.docx?$/i, ''),
      },
    );
    void navigate({ to: '/drafts/$draftId', params: { draftId }, search: { module: 'review' } });
  };
  // Without a readable file the template page falls back to its upload pane.
  const makeTemplate = async () => {
    const blob = await loadBlob(item).catch(() => null);
    setPendingTemplateUpload(blob ? new File([blob], item.name) : null);
    void navigate({ to: '/drafts/templates/new' });
  };

  useEffect(() => {
    // A drawer opened on top handles Escape first and marks the event.
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && !event.defaultPrevented && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label={item.name}
      className="fixed inset-0 z-50 flex flex-col bg-neutral-950/90"
    >
      <header className="flex shrink-0 items-center gap-4 px-6 py-3">
        <button type="button" aria-label="Close preview" onClick={onClose} className="text-white">
          <X className="size-6" aria-hidden />
        </button>
        <FileTypeIcon fileName={item.name} className="size-6 shrink-0" aria-hidden />
        <h1 className="min-w-0 flex-1 truncate text-lg font-medium text-white">{item.name}</h1>
        <div className="flex shrink-0 items-center gap-2">
          <HeaderAction
            icon={<ESignatureFlatIcon className="size-4" aria-hidden />}
            onClick={unavailable('e-Sign')}
          >
            e-Sign
          </HeaderAction>
          <HeaderAction
            icon={<EMeteraiFlatIcon className="size-4" aria-hidden />}
            onClick={unavailable('e-Meterai')}
          >
            e-Materai
          </HeaderAction>
          <span className="mx-2 h-6 w-0.5 bg-white/20" aria-hidden />
          {isWord && (
            <>
              <HeaderAction
                icon={<Pencil className="size-4" aria-hidden />}
                onClick={unavailable('Word editing')}
              >
                Edit
              </HeaderAction>
              <MoreMenu
                onReview={review}
                onTemplate={() => void makeTemplate()}
              />
            </>
          )}
          <HeaderAction icon={<Download className="size-4" aria-hidden />} onClick={download}>
            Download
          </HeaderAction>
          {!item.is_shared && (
            <button
              type="button"
              onClick={() => onAction({ type: 'share', item })}
              className="flex h-9 cursor-pointer items-center gap-2 rounded-full bg-[#005cff] px-4 text-sm font-medium text-white"
            >
              <Share2 className="size-4" aria-hidden />
              Share
            </button>
          )}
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
        <PreviewBody key={item.id} item={item} onDownload={download} />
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
