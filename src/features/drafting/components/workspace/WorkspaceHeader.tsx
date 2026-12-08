import type { ReactNode } from 'react';
import { useState } from 'react';
import { ArrowLeft, ChevronDown, Pencil, Share2 } from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import { useHeaderStore } from '@/stores/header-store';
import { useFlowCopy } from '../../flow-i18n';
import { useDraftingLanguage } from '../../i18n';
import { useShareCopy } from '../../share-i18n';
import type { Locale, PreviewMode } from '../../types';

/** Top navigation bar (Figma "Legal drafting navigation"). Replaces the shell header here. */
export function WorkspaceNav({
  onBack,
  backLabel,
  showTitle = true,
  title,
  action,
  tabs,
  flat = false,
  hideAccount = false,
  centerTabs = false,
}: {
  onBack: () => void;
  /** Overrides the back link text (the prompt page names where it returns to). */
  backLabel?: string;
  showTitle?: boolean;
  /** Overrides the bar's title, e.g. the file name on the published document preview. */
  title?: string;
  /** Rendered before the account, e.g. the expert-help button. */
  action?: ReactNode;
  /** Rendered after the back link, e.g. the drafting section tabs. */
  tabs?: ReactNode;
  /** Drops the bar's drop shadow. */
  flat?: boolean;
  /** Drops the account menu on the right. */
  hideAccount?: boolean;
  /** Centres the tabs in the bar from `lg` up; below that they take their own row. */
  centerTabs?: boolean;
}) {
  const { copy } = useDraftingLanguage();
  const user = useHeaderStore((s) => s.user);
  const company = useHeaderStore((s) => s.activeCompany);
  const accountName = company?.name ?? user?.name ?? 'CGI';
  const back = (
    <button
      type="button"
      onClick={onBack}
      className="flex min-h-10 shrink-0 items-center gap-2 rounded px-1 text-sm font-medium leading-5 text-[#003eb8] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {backLabel ?? copy.documents}
    </button>
  );
  return (
    // Mirrors the "Add e-Meterai" header in DocumentPreviewModal.
    <nav
      className={cn(
        'flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 bg-white px-4 py-2 sm:px-6',
        centerTabs
          ? 'justify-between gap-y-2 lg:grid lg:grid-cols-[1fr_auto_1fr]'
          : 'sm:flex-nowrap',
        !flat && 'shadow-[0_1px_2px_rgba(0,0,0,0.1)]',
      )}
    >
      {centerTabs ? (
        <div className="flex items-center gap-4">
          {back}
          <span aria-hidden="true" className="bg-border-subtle h-8 w-px shrink-0" />
        </div>
      ) : (
        back
      )}
      {tabs}
      {showTitle && (
        <>
          <span aria-hidden="true" className="h-8 w-px shrink-0 bg-[#eee]" />
          <span className="min-w-0 truncate text-lg font-medium leading-7 text-neutral-900">
            {title ?? copy.legalDrafting}
          </span>
        </>
      )}
      {!centerTabs && <div className="flex-1" />}
      <div
        className={cn(
          'flex shrink-0 items-center gap-4 sm:gap-8',
          centerTabs && 'lg:justify-self-end',
        )}
      >
        {action}
        {!hideAccount && (
          <div className="flex items-center gap-2">
            <span className="bg-brand-700 grid size-8 place-items-center rounded-full text-sm font-medium text-white">
              {accountName.charAt(0).toUpperCase()}
            </span>
            <span className="text-sm font-medium text-neutral-800">{accountName}</span>
            <ChevronDown aria-hidden="true" className="size-5 text-neutral-700" />
          </div>
        )}
      </div>
    </nav>
  );
}

interface EditorBarProps {
  name: string;
  docTypeLabel: string;
  /** "My Documents" or the folder the draft was saved in. */
  place: string;
  docLanguage: Locale;
  previewMode: PreviewMode;
  onRename: (name: string) => void;
  onPreviewMode: (mode: PreviewMode) => void;
  onReset: () => void;
  /** Published drafts are labelled Final instead of Draft. */
  published: boolean;
  approvalPending: boolean;
  shareCount: number;
  onShare: () => void;
}

/** Editor header (node A): draft identity and where it is saved, preview language, reset. */
export function EditorBar({
  name,
  docTypeLabel,
  place,
  docLanguage,
  previewMode,
  onRename,
  onPreviewMode,
  onReset,
  published,
  approvalPending,
  shareCount,
  onShare,
}: EditorBarProps) {
  const { copy: shareCopy } = useShareCopy();
  const { copy } = useDraftingLanguage();
  const primary = docLanguage.toUpperCase();
  const secondary = docLanguage === 'id' ? 'EN' : 'ID';

  return (
    <div className="flex min-h-[78px] flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-white px-6 py-3">
      <DraftIdentity
        name={name}
        docTypeLabel={docTypeLabel}
        place={place}
        published={published}
        approvalPending={approvalPending}
        onRename={onRename}
      />

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onShare}
          className="border-border-default flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
        >
          <Share2 aria-hidden="true" className="size-3.5" />
          {shareCopy.share}
          {shareCount > 0 && (
            <span className="rounded-full bg-neutral-100 px-1.5 text-[10px]">{shareCount}</span>
          )}
        </button>
        <div
          role="radiogroup"
          aria-label={copy.previewLanguage}
          className="border-border-default flex gap-0.5 rounded-lg border bg-neutral-100 p-0.5"
        >
          {(['single', 'bilingual'] as const).map((mode) => {
            const active = previewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onPreviewMode(mode)}
                className={cn(
                  'rounded-md px-3 py-[5px] text-xs font-medium',
                  active ? 'shadow-elevation-1 bg-white text-neutral-800' : 'text-neutral-600',
                )}
              >
                {mode === 'single' ? primary : `${primary} | ${secondary}`}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="h-7 rounded-lg px-3 text-xs font-medium text-neutral-500 hover:bg-neutral-100"
        >
          {copy.reset}
        </button>
      </div>
    </div>
  );
}

function DraftIdentity({
  name,
  docTypeLabel,
  place,
  published,
  approvalPending,
  onRename,
}: {
  name: string;
  docTypeLabel: string;
  place: string;
  published: boolean;
  approvalPending: boolean;
  onRename: (name: string) => void;
}) {
  const { copy: shareCopy } = useShareCopy();
  const { copy } = useDraftingLanguage();
  const { copy: flowCopy } = useFlowCopy();
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center gap-2.5">
        {editing ? (
          <input
            autoFocus
            aria-label={copy.renameDraft}
            defaultValue={name}
            onBlur={(event) => {
              onRename(event.target.value);
              setEditing(false);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
              if (event.key === 'Escape') setEditing(false);
            }}
            className="border-brand-accent rounded-md border px-1.5 text-lg font-medium text-neutral-800 outline-none"
          />
        ) : (
          <>
            <h1 className="truncate text-lg font-medium text-neutral-800">{name}</h1>
            <button
              type="button"
              aria-label={copy.renameDraft}
              onClick={() => setEditing(true)}
              className="rounded p-0.5 text-neutral-600 hover:bg-neutral-100"
            >
              <Pencil className="size-4" />
            </button>
          </>
        )}
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium',
            published ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-700',
          )}
        >
          {published ? shareCopy.finalLabel : flowCopy.draftLabel}
        </span>
        {approvalPending && (
          <span className="bg-progress-50 text-progress-600 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium">
            {shareCopy.waitingApproval}
          </span>
        )}
      </div>
      <p className="flex items-center gap-2 text-[11px] text-neutral-500">
        <span>{docTypeLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{place}</span>
      </p>
    </div>
  );
}
