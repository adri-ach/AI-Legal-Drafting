import { useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button, cn } from "@business-control-ui/ui";
import downloadDisabledIcon from "../../assets/download-disabled.svg";
import shareDisabledIcon from "../../assets/share-disabled.svg";
import { useEditorCopy } from "../../editor-i18n";
import { useDraftingLanguage } from "../../i18n";
import { usePreviewCopy } from "../../preview-i18n";
import { useShareCopy } from "../../share-i18n";
import type { EditMode, Locale } from "../../types";
import { ExpertHelpAction } from "../flow/ExpertHelpAction";
import { TokenBalance } from "../flow/TokenBalance";
import { DownloadMenu, HeaderDivider, ShareButton } from "./header-parts";
import { actionLabel, outlinedButton } from "./header-styles";

interface EditorHeaderProps {
  /** Where the back link returns to: "My Documents" or the draft's folder. */
  backLabel: string;
  onBack: () => void;
  name: string;
  onRename: (name: string) => void;
  published: boolean;
  approvalPending: boolean;
  /** Last autosave; shown on an unpublished draft in the editor. */
  savedAt?: string;
  /** Edit mode, Share and Download show only when their handlers are passed. */
  editMode?: EditMode;
  onEditMode?: (mode: EditMode) => void;
  shareCount?: number;
  onShare?: () => void;
  onExportWord?: () => void;
  onExportPdf?: () => void;
  onPublish: () => void;
  /** Questionnaire step: Share, Download and Publish show disabled, and the status badge hides. */
  locked?: boolean;
}

const divider = <HeaderDivider />;

function formatSavedAt(iso: string, locale: Locale) {
  const savedAt = new Date(iso);
  const dateLocale = locale === "id" ? "id-ID" : "en-GB";
  const date = savedAt.toLocaleDateString(dateLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = savedAt.toLocaleTimeString(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date}, ${time}`;
}

/**
 * Single editor header (Figma "Header - Editor Page" and "Header - Questionnaire Page", 64px):
 * back, draft identity, autosave time, expert help, token balance,
 * edit mode, actions.
 */
export function EditorHeader({
  backLabel,
  onBack,
  name,
  onRename,
  published,
  approvalPending,
  savedAt,
  editMode,
  onEditMode,
  shareCount,
  onShare,
  onExportWord,
  onExportPdf,
  onPublish,
  locked = false,
}: EditorHeaderProps) {
  const { copy, locale } = useEditorCopy();
  const { copy: previewCopy } = usePreviewCopy();
  const { copy: draftingCopy } = useDraftingLanguage();
  const { copy: shareCopy } = useShareCopy();
  const [editing, setEditing] = useState(false);

  return (
    <header className="relative z-10 flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 bg-white px-6 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <button
        type="button"
        onClick={onBack}
        className="text-link flex h-10 shrink-0 items-center gap-2 rounded-full px-1 text-sm font-medium hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {backLabel}
      </button>
      <span aria-hidden="true" className="bg-border-subtle h-8 w-px" />

      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {editing ? (
          <input
            autoFocus
            aria-label={draftingCopy.renameDraft}
            defaultValue={name}
            onBlur={(event) => {
              onRename(event.target.value);
              setEditing(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") setEditing(false);
            }}
            className="border-brand-accent min-w-0 rounded-md border px-1.5 text-lg font-medium text-neutral-900 outline-none"
          />
        ) : (
          <>
            <h1 className="truncate text-lg font-medium leading-7 text-neutral-900">
              {name}
            </h1>
            <button
              type="button"
              aria-label={draftingCopy.renameDraft}
              onClick={() => setEditing(true)}
              className="shrink-0 rounded p-0.5 text-neutral-600 hover:bg-neutral-100"
            >
              <Pencil className="size-4" />
            </button>
          </>
        )}
        {!locked && published && (
          <span className="bg-success-50 text-success-700 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium">
            {shareCopy.finalLabel}
          </span>
        )}
        {approvalPending && (
          <span className="bg-progress-50 text-progress-600 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium">
            {shareCopy.waitingApproval}
          </span>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-4">
        {!locked && !published && savedAt && (
          <time
            dateTime={savedAt}
            className="whitespace-nowrap text-xs leading-4 text-neutral-500"
          >
            {copy.autoSavedAt(formatSavedAt(savedAt, locale))}
          </time>
        )}
        <div className="flex items-center gap-3">
          <ExpertHelpAction className="h-9" />
          <TokenBalance />
        </div>
        {divider}
        {onEditMode && (
          <>
            <div
              role="radiogroup"
              aria-label={previewCopy.editingMode}
              className="border-border-default flex rounded-xl border p-[3px]"
            >
              {(["direct", "suggest"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={editMode === mode}
                  onClick={() => onEditMode(mode)}
                  className={cn(
                    "rounded-lg px-2.5 py-2 text-sm",
                    editMode === mode
                      ? "bg-progress-50 text-link"
                      : "text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {mode === "direct"
                    ? previewCopy.directEdits
                    : previewCopy.suggestEdits}
                </button>
              ))}
            </div>
            {divider}
          </>
        )}
        {locked && (
          <>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline-dark"
                disabled
                className={outlinedButton}
              >
                <img src={shareDisabledIcon} alt="" className="block" />
                {shareCopy.share}
              </Button>
              <Button
                type="button"
                variant="outline-dark"
                disabled
                className={outlinedButton}
              >
                <img src={downloadDisabledIcon} alt="" className="block" />
                {copy.download}
              </Button>
            </div>
            {divider}
          </>
        )}
        {!locked && onShare && onExportWord && onExportPdf && (
          <>
            <div className="flex items-center gap-2">
              <ShareButton onClick={onShare} count={shareCount} />
              <DownloadMenu
                items={[
                  [copy.downloadWord, onExportWord],
                  [copy.downloadPdf, onExportPdf],
                ]}
              />
            </div>
            {divider}
          </>
        )}
        {!published && (
          <Button
            type="button"
            onClick={onPublish}
            disabled={locked}
            className={cn(
              actionLabel,
              "rounded-full disabled:bg-neutral-200 disabled:text-[#bdbdbd]",
            )}
          >
            {previewCopy.publishDraft}
          </Button>
        )}
      </div>
    </header>
  );
}
