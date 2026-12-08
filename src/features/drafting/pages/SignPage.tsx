import { useState, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, CheckCircle2, FileText, PenLine, Save, Stamp } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import { ReadOnlyDocument } from '../components/document/ReadOnlyDocument';
import { WorkspaceNav } from '../components/workspace/WorkspaceHeader';
import { findFolder } from '../fixtures/folders';
import { draftTemplate } from '../template-definition';
import { useDraftingLanguage } from '../i18n';
import { pdfFileName } from '../repository';
import { useShareCopy } from '../share-i18n';
import { preselectedAction } from '../sign';
import { useDraftingStore } from '../store';
import type { Draft, SignAction } from '../types';

/**
 * "Open the shared sign and stamp page with the PDF; preselect the action from the
 * questionnaire" → "Choose action". Save only ends here; e-Sign and e-Meterai hand off to
 * their own flows, which this prototype stops at.
 */
export function SignPage({ draftId }: { draftId: string }) {
  const { copy: base } = useDraftingLanguage();
  const navigate = useNavigate();
  const draft = useDraftingStore((s) => s.drafts[draftId]);
  const template = draftTemplate(draft, useDraftingStore.getState().templateDefinitions);
  const preselected = draft ? preselectedAction(draft.intent) : null;
  const [action, setAction] = useState<SignAction | null>(preselected);
  const [done, setDone] = useState<Exclude<SignAction, 'emeterai'> | null>(null);

  if (!draft || !template) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-neutral-600">
        {base.draftNotFound}
      </div>
    );
  }

  const pdfName = pdfFileName(draft.published ?? draft);
  const folder = findFolder(draft.folderId);
  const toDocuments = () =>
    void navigate(
      folder ? { to: '/folders/$folderId', params: { folderId: folder.id } } : { to: '/' },
    );

  return (
    <div className="bg-neutral-75 flex h-screen flex-col text-neutral-800">
      <WorkspaceNav onBack={() => void navigate({ to: '/drafts/$draftId', params: { draftId } })} />
      {done ? (
        <Outcome
          action={done}
          pdfName={pdfName}
          onBack={toDocuments}
          onAgain={() => setDone(null)}
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <p className="border-border-default flex items-center gap-2 border-b bg-white px-6 py-3 text-sm font-medium">
              <FileText aria-hidden="true" className="text-error-600 size-5" />
              {pdfName}
            </p>
            <div className="min-h-0 flex-1 overflow-auto p-6">
              <ReadOnlyDocument template={template} draft={draft} label={pdfName} />
            </div>
          </main>
          <ActionPanel
            draft={draft}
            action={action}
            preselected={preselected}
            onAction={setAction}
            onContinue={() => {
              if (!action) return;
              // e-Meterai continues at node B: billing and quota, placement, OTP.
              if (action === 'emeterai') {
                void navigate({
                  to: '/drafts/$draftId/stamp',
                  params: { draftId },
                });
                return;
              }
              useDraftingStore.getState().chooseSignAction(draftId, action);
              setDone(action);
            }}
          />
        </div>
      )}
    </div>
  );
}

function ActionPanel({
  draft,
  action,
  preselected,
  onAction,
  onContinue,
}: {
  draft: Draft;
  action: SignAction | null;
  preselected: SignAction | null;
  onAction: (action: SignAction) => void;
  onContinue: () => void;
}) {
  const { copy } = useShareCopy();
  const options: Array<{
    key: SignAction;
    icon: ReactNode;
    title: string;
    body: string;
  }> = [
    {
      key: 'esign',
      icon: <PenLine className="size-5" />,
      title: copy.actionEsign,
      body: copy.actionEsignBody,
    },
    {
      key: 'emeterai',
      icon: <Stamp className="size-5" />,
      title: copy.actionEmeterai,
      body: copy.actionEmeteraiBody,
    },
    {
      key: 'save',
      icon: <Save className="size-5" />,
      title: copy.actionSave,
      body: copy.actionSaveBody,
    },
  ];
  const alsoEmeterai = draft.intent.esign && draft.intent.emeterai;

  return (
    <aside
      aria-label={copy.chooseAction}
      className="border-border-default flex shrink-0 flex-col gap-4 border-t bg-white p-5 lg:w-[360px] lg:border-l lg:border-t-0"
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-medium">{copy.signPageTitle}</h1>
        <p className="text-sm text-neutral-600">{copy.chooseAction}</p>
      </div>
      <div role="radiogroup" aria-label={copy.chooseAction} className="flex flex-col gap-2">
        {options.map((option) => {
          const checked = action === option.key;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onAction(option.key)}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3 text-left transition-colors',
                checked
                  ? 'border-brand-accent bg-progress-50'
                  : 'border-border-default hover:bg-neutral-50',
              )}
            >
              <span className="text-link mt-0.5">{option.icon}</span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  {option.title}
                  {preselected === option.key && (
                    <span className="bg-progress-50 text-progress-600 rounded-full px-2 text-[10px] font-medium">
                      {copy.preselected}
                    </span>
                  )}
                </span>
                <span className="text-xs leading-5 text-neutral-600">{option.body}</span>
              </span>
            </button>
          );
        })}
      </div>
      {alsoEmeterai && (
        <p className="bg-warning-50 text-warning-700 rounded-lg px-3 py-2 text-xs">
          {copy.alsoRequested(copy.actionEmeterai)}
        </p>
      )}
      <Button variant="primary" className="mt-auto" disabled={!action} onClick={onContinue}>
        {copy.continue}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </aside>
  );
}

/** Save only, or the e-Sign handoff; e-Meterai continues on the stamp page instead. */
function Outcome({
  action,
  pdfName,
  onBack,
  onAgain,
}: {
  action: Exclude<SignAction, 'emeterai'>;
  pdfName: string;
  onBack: () => void;
  onAgain: () => void;
}) {
  const { copy } = useShareCopy();
  const title = action === 'save' ? copy.savedOnly(pdfName) : copy.handoffEsignTitle;
  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <CheckCircle2 aria-hidden="true" className="text-success-600 size-12" />
      <p className="text-lg font-medium">{title}</p>
      {action !== 'save' && (
        <p className="max-w-[420px] text-sm leading-5 text-neutral-600">
          {copy.handoffBody(pdfName)}
        </p>
      )}
      <div className="flex gap-2">
        <Button variant="outline-secondary" onClick={onAgain}>
          {copy.backToSignPage}
        </Button>
        <Button variant="primary" onClick={onBack}>
          {copy.backToDocuments}
        </Button>
      </div>
    </div>
  );
}
