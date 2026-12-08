import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { CheckCircle2, ChevronRight, Folder, Plus, Sparkles } from 'lucide-react';
import { Button } from '@business-control-ui/ui';
import { CreateDocumentDialog } from '../components/repository/CreateDocumentDialog';
import { FileList } from '../components/repository/FileList';
import { ShareDialog } from '../components/share/ShareDialog';
import { placeLabel, useFlowCopy } from '../flow-i18n';
import { FOLDERS, findFolder } from '../fixtures/folders';
import { draftFileName, listFiles } from '../repository';
import { MOCK_AUTHOR, useDraftingStore } from '../store';

/**
 * Mock of the document repository — the host the drafting plugin lives on. My Documents
 * (`folderId` null) shows the Create document card and the folders; a folder shows its own
 * Create document button. `savedDraftId` highlights a draft that was just generated.
 */
export function DocumentsPage({
  folderId,
  savedDraftId,
}: {
  folderId: string | null;
  savedDraftId?: string;
}) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const drafts = useDraftingStore((s) => s.drafts);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [shareDraftId, setShareDraftId] = useState<string | null>(null);
  const shareDraft = shareDraftId ? drafts[shareDraftId] : undefined;
  const folder = findFolder(folderId);
  const rows = useMemo(() => listFiles(folderId, drafts), [folderId, drafts]);
  const saved = savedDraftId ? drafts[savedDraftId] : undefined;
  const [toast, setToast] = useState(
    saved ? copy.savedToast(draftFileName(saved), placeLabel(copy, folder?.name)) : null,
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (folderId && !folder) {
    return <p className="p-6 text-sm text-neutral-600">{copy.folderNotFound}</p>;
  }

  const startDraft = () =>
    void navigate({
      to: '/drafts/onboarding',
      search: { ...(folderId ? { folderId } : {}), templates: 'none' as const },
    });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-white text-neutral-800">
      <header className="border-border-default flex flex-wrap items-center justify-between gap-3 border-b px-6 py-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[19px] font-medium">
          {folder ? (
            <>
              <Link to="/" className="text-neutral-500 hover:underline">
                {copy.myDocuments}
              </Link>
              <ChevronRight aria-hidden="true" className="size-4 text-neutral-400" />
              <h1>{folder.name}</h1>
            </>
          ) : (
            <h1>{copy.myDocuments}</h1>
          )}
        </nav>
        {folder && (
          <Button variant="primary" onClick={() => setChooserOpen(true)}>
            <Plus aria-hidden="true" className="size-4" />
            {copy.createDocument}
          </Button>
        )}
      </header>

      <main className="flex w-full max-w-[1060px] flex-col gap-8 p-6">
        {!folder && (
          <>
            <button
              type="button"
              onClick={() => setChooserOpen(true)}
              className="border-border-default hover:border-brand-accent hover:bg-progress-50 flex max-w-[360px] items-start gap-4 rounded-2xl border p-5 text-left transition-colors"
            >
              <span className="bg-progress-50 text-link grid size-11 shrink-0 place-items-center rounded-xl">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-base font-medium">{copy.createDocument}</span>
                <span className="text-sm leading-5 text-neutral-600">
                  {copy.createDocumentBody}
                </span>
              </span>
            </button>

            <section aria-labelledby="folders-heading" className="flex flex-col gap-3">
              <h2 id="folders-heading" className="text-sm text-neutral-500">
                {copy.folders}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {FOLDERS.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/folders/$folderId"
                      params={{ folderId: item.id }}
                      className="border-border-default flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium hover:bg-neutral-50"
                    >
                      <Folder aria-hidden="true" className="size-5 text-neutral-500" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        <section aria-labelledby="files-heading" className="flex flex-col gap-3">
          <h2 id="files-heading" className="text-sm text-neutral-500">
            {copy.files}
          </h2>
          <FileList rows={rows} highlightId={savedDraftId} onShare={setShareDraftId} />
        </section>
      </main>

      <CreateDocumentDialog open={chooserOpen} onOpenChange={setChooserOpen} onDraft={startDraft} />

      {shareDraft && (
        <ShareDialog
          open
          draft={shareDraft}
          ownerName={MOCK_AUTHOR}
          onOpenChange={(open) => !open && setShareDraftId(null)}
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
