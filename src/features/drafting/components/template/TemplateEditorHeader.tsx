import { useState } from 'react';
import { ArrowLeft, LoaderCircle, Pencil } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { ExpertHelpAction } from '../flow/ExpertHelpAction';
import { DownloadMenu, HeaderDivider, ShareButton } from '../editor/header-parts';
import { actionLabel } from '../editor/header-styles';

interface TemplateEditorHeaderProps {
  title: string;
  onBack(): void;
  /** While AI extracts placeholders: the same bar with Share, Download and Save disabled. */
  extracting?: boolean;
  onRename?(name: string): void;
  /** Save state from `useTemplateEditor`: an error, saving, unsaved, saved or opening. */
  status?: string;
  error?: string;
  unsaved?: boolean;
  ready?: boolean;
  saving?: boolean;
  onSave?(): void;
  onShare?(): void;
  shareCount?: number;
  onDownloadWord?(): void;
  /** "Use This Template": start a document from the saved template. Hidden when omitted. */
  onUse?(): void;
  /** The draft is being started. */
  using?: boolean;
}

/**
 * Template editor header, laid out like the draft editor's `EditorHeader` (Figma "Header -
 * Editor Page"): back, template name with rename, save state in the autosave slot, expert help,
 * Share and Download, and "Save template" where Publish sits.
 */
export function TemplateEditorHeader({
  title,
  onBack,
  extracting = false,
  onRename,
  status = '',
  error = '',
  unsaved = false,
  ready = false,
  saving = false,
  onSave,
  onShare,
  shareCount,
  onDownloadWord,
  onUse,
  using = false,
}: TemplateEditorHeaderProps) {
  const { copy } = useFlowCopy();
  const [renaming, setRenaming] = useState(false);
  return (
    <header className="relative z-10 flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 bg-white px-6 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <button
        type="button"
        onClick={onBack}
        className="text-link flex h-10 shrink-0 items-center gap-2 rounded-full px-1 text-sm font-medium hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {copy.backToTemplates}
      </button>
      <span aria-hidden="true" className="bg-border-subtle h-8 w-px" />
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {renaming && onRename ? (
          <input
            autoFocus
            aria-label={copy.renameTemplateLabel}
            defaultValue={title}
            onBlur={(event) => {
              const name = event.target.value.trim();
              if (name && name !== title) onRename?.(name);
              setRenaming(false);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
              if (event.key === 'Escape') setRenaming(false);
            }}
            className="border-brand-accent min-w-0 rounded-md border px-1.5 text-lg font-medium text-neutral-900 outline-none"
          />
        ) : (
          <>
            <h1 className="truncate text-lg font-medium leading-7 text-neutral-900">{title}</h1>
            <button
              type="button"
              aria-label={copy.renameTemplateLabel}
              disabled={extracting}
              onClick={() => setRenaming(true)}
              className="shrink-0 rounded p-0.5 text-neutral-600 hover:bg-neutral-100 disabled:hover:bg-transparent"
            >
              <Pencil aria-hidden="true" className="size-4" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-4">
        {!extracting && (
          <p
            role={error ? 'alert' : 'status'}
            title={status}
            className={cn(
              'max-w-[280px] truncate text-xs leading-4',
              error ? 'text-error-700' : unsaved ? 'text-warning-700' : 'text-neutral-500',
            )}
          >
            {status}
          </p>
        )}
        <ExpertHelpAction />
        <HeaderDivider />
        <div className="flex items-center gap-2">
          <ShareButton onClick={() => onShare?.()} count={shareCount} disabled={extracting} />
          <DownloadMenu
            items={[[copy.downloadDocx, () => onDownloadWord?.()]]}
            disabled={extracting}
          />
        </div>
        <HeaderDivider />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={onUse ? 'outline-dark' : 'primary'}
            disabled={extracting || !ready || saving}
            onClick={() => onSave?.()}
            className="h-9 rounded-full leading-[18px] tracking-[0.15px] disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-[#bdbdbd] disabled:opacity-100"
          >
            {saving && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {onUse ? copy.saveTemplateShort : copy.saveTemplate}
          </Button>
          {onUse && (
            <Button
              type="button"
              disabled={extracting || !ready || saving || unsaved || using}
              title={unsaved ? copy.useTemplateSaveFirst : undefined}
              onClick={onUse}
              className={cn(
                actionLabel,
                'rounded-full disabled:bg-neutral-200 disabled:text-[#bdbdbd]',
              )}
            >
              {copy.useThisTemplateAction}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
