import { useMemo, useState, type ReactNode } from 'react';
import { FileText, Link2Off, ShieldCheck } from 'lucide-react';
import { Button } from '@business-control-ui/ui';
import { ReadOnlyDocument } from '../components/document/ReadOnlyDocument';
import { FormattingToolbar } from '../components/editor/FormattingToolbar';
import { EditableDocument, type ActiveClause } from '../components/preview/EditableDocument';
import type { SelectedClause } from '../components/preview/assistant';
import { draftTemplate } from '../template-definition';
import { findConflicts } from '../progress';
import { draftFileName } from '../repository';
import { permissionLabel, useShareCopy } from '../share-i18n';
import { MOCK_AUTHOR, useDraftingStore } from '../store';
import type { Draft, DraftShare } from '../types';

const NO_SUGGESTIONS = new Map<string, string>();

/**
 * Recipient side of sharing: the invite link. External emails accept the T&C first (#656);
 * then the document opens with the granted permission — View, Comment or Edit. Changes the
 * owner makes to the permission, or removing access, apply on the next render.
 */
export function SharedDocumentPage({ token }: { token: string }) {
  const { copy } = useShareCopy();
  const drafts = useDraftingStore((s) => s.drafts);
  const match = useMemo(() => findShare(drafts, token), [drafts, token]);

  if (!match) {
    return (
      <Shell>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <Link2Off aria-hidden="true" className="size-10 text-neutral-400" />
          <p className="text-base font-medium text-neutral-800">{copy.linkInvalid}</p>
          <p className="text-sm text-neutral-600">{copy.linkInvalidBody}</p>
        </div>
      </Shell>
    );
  }

  const { draft, share } = match;
  const template = draftTemplate(draft, useDraftingStore.getState().templateDefinitions);
  if (!template) return null;
  if (share.status === 'invited') return <TermsGate draft={draft} share={share} />;

  return (
    <Shell email={share.email}>
      <div className="border-border-default flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-3">
        <div className="flex min-w-0 flex-col">
          <h1 className="flex items-center gap-2 truncate text-lg font-medium text-neutral-800">
            <FileText aria-hidden="true" className="size-5 shrink-0 text-neutral-600" />
            {draftFileName(draft)}
          </h1>
          <p className="text-xs text-neutral-500">{copy.sharedBy(MOCK_AUTHOR)}</p>
          {share.message && (
            <p className="mt-1 whitespace-pre-line text-xs text-neutral-700">{share.message}</p>
          )}
        </div>
        <span className="bg-progress-50 text-progress-600 rounded-full px-3 py-1 text-xs font-medium">
          {copy.youCan(permissionLabel(copy, share.permission))}
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <main className="bg-neutral-75 flex min-w-0 flex-1 flex-col">
          {share.permission === 'edit' ? (
            <RecipientEditor draft={draft} />
          ) : (
            <div className="min-h-0 flex-1 overflow-auto px-6 py-6">
              <ReadOnlyDocument template={template} draft={draft} label={draft.name} />
            </div>
          )}
        </main>
        {share.permission !== 'view' && <RecipientComments draft={draft} share={share} />}
      </div>
    </Shell>
  );
}

function findShare(drafts: Record<string, Draft>, token: string) {
  for (const draft of Object.values(drafts)) {
    const share = draft.shares.find((item) => item.token === token);
    if (share) return { draft, share };
  }
  return null;
}

function Shell({ email, children }: { email?: string; children: ReactNode }) {
  return (
    <div className="bg-neutral-75 flex h-screen flex-col text-neutral-800">
      <nav className="border-border-subtle flex items-center justify-between border-b bg-white px-8 py-[18px]">
        <span className="text-sm font-bold tracking-[-0.28px]">Achilles</span>
        {email && <span className="text-sm text-neutral-600">{email}</span>}
      </nav>
      {children}
    </div>
  );
}

function TermsGate({ draft, share }: { draft: Draft; share: DraftShare }) {
  const { copy } = useShareCopy();
  const [agreed, setAgreed] = useState(false);
  return (
    <Shell email={share.email}>
      <div className="flex flex-1 items-center justify-center px-4">
        <section className="shadow-elevation-1 flex w-full max-w-[460px] flex-col gap-4 rounded-2xl bg-white p-6">
          <ShieldCheck aria-hidden="true" className="text-link size-8" />
          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-neutral-500">{copy.sharedBy(MOCK_AUTHOR)}</p>
            <h1 className="text-lg font-medium">{copy.tncTitle}</h1>
            <p className="text-sm leading-5 text-neutral-600">{copy.tncBody}</p>
          </div>
          <p className="border-border-default flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <FileText aria-hidden="true" className="size-4 text-neutral-600" />
            <span className="flex-1 truncate">{draftFileName(draft)}</span>
            <span className="text-xs text-neutral-500">
              {permissionLabel(copy, share.permission)}
            </span>
          </p>
          <label className="flex items-start gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="accent-brand-accent mt-0.5"
            />
            {copy.tncAgree}
          </label>
          <Button
            variant="primary"
            disabled={!agreed}
            onClick={() => useDraftingStore.getState().acceptInvite(draft.id, share.id)}
          >
            {copy.tncContinue}
          </Button>
        </section>
      </div>
    </Shell>
  );
}

function RecipientEditor({ draft }: { draft: Draft }) {
  const template = draftTemplate(draft, useDraftingStore.getState().templateDefinitions);
  const [selected, setSelected] = useState<SelectedClause | null>(null);
  const [zoom, setZoom] = useState(100);
  const [active, setActive] = useState<ActiveClause | null>(null);
  if (!template) return null;
  const store = useDraftingStore.getState();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 justify-center px-4 py-2">
        <FormattingToolbar zoom={zoom} onZoom={setZoom} active={active} />
      </div>
      <EditableDocument
        template={template}
        draft={draft}
        conflicts={findConflicts(draft.company, draft.parties)}
        editMode="direct"
        zoom={zoom}
        selected={selected}
        onSelect={setSelected}
        onCommit={(key, edit, original) =>
          store.setEdit(draft.id, key, { ...edit, original, mode: 'direct' })
        }
        onDecide={(key, accept) => store.decideSuggestion(draft.id, key, accept)}
        onJump={() => undefined}
        reviewRows={NO_SUGGESTIONS}
        onOpenSuggestion={() => undefined}
        onOpenComments={() => undefined}
        onActiveClause={setActive}
      />
    </div>
  );
}

function RecipientComments({ draft, share }: { draft: Draft; share: DraftShare }) {
  const { copy } = useShareCopy();
  const [text, setText] = useState('');
  return (
    <aside
      aria-label={copy.recipientComments}
      className="border-border-default flex w-[300px] shrink-0 flex-col border-l bg-white"
    >
      <h2 className="border-border-default border-b px-4 py-3 text-sm font-medium">
        {copy.recipientComments}
      </h2>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            useDraftingStore
              .getState()
              .addComment(draft.id, { text: text.trim() }, share.name ?? share.email);
            setText('');
          }}
          className="flex flex-col gap-2"
        >
          <textarea
            aria-label={copy.recipientCommentPlaceholder}
            placeholder={copy.recipientCommentPlaceholder}
            rows={2}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="focus:border-brand-accent rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none"
          />
          <Button
            type="submit"
            size="xs"
            variant="primary"
            disabled={!text.trim()}
            className="self-end"
          >
            {copy.post}
          </Button>
        </form>
        {draft.comments.length === 0 && (
          <p className="pt-4 text-center text-sm text-neutral-500">{copy.noComments}</p>
        )}
        {[...draft.comments].reverse().map((comment) => (
          <article
            key={comment.id}
            className="border-border-default flex flex-col gap-1 rounded-xl border p-3 text-xs"
          >
            <span className="font-medium text-neutral-800">{comment.author}</span>
            <p className="text-sm text-neutral-800">{comment.text}</p>
          </article>
        ))}
      </div>
    </aside>
  );
}
