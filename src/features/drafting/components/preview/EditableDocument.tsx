import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Check, MessageSquare, Sparkles, X } from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import { useDraftingLanguage } from '../../i18n';
import { usePreviewCopy } from '../../preview-i18n';
import type { NpwpConflicts } from '../../progress';
import { escapeHtml, hasFormatting, htmlToText, sanitizeClauseHtml } from '../../rich-text';
import type { ClauseEdit, ClauseStyle, Draft, EditMode, Locale, Template } from '../../types';
import { Clause } from '../document/Clause';
import {
  BLOCK_CLASS,
  clausePlainText,
  editKey,
  expandRows,
  rowTargets,
  type Row,
} from '../document/paper';
import type { SelectedClause } from './assistant';

/** What the formatting toolbar works on: the clause being edited. */
export interface ActiveClause {
  element: HTMLElement;
  style: ClauseStyle;
  setStyle: (style: ClauseStyle) => void;
  /** Commits what has been typed so far and keeps the clause open. */
  flush: () => void;
}

export type ClauseCommit = Pick<ClauseEdit, 'text' | 'html' | 'style'>;

interface EditableDocumentProps {
  template: Template;
  draft: Draft;
  conflicts: NpwpConflicts;
  editMode: EditMode;
  zoom: number;
  selected: SelectedClause | null;
  onSelect: (clause: SelectedClause) => void;
  onCommit: (key: string, edit: ClauseCommit, original: string) => void;
  onDecide: (key: string, accept: boolean) => void;
  onJump: (target: string) => void;
  /** Rows with an AI review suggestion waiting, rowKey → suggestion id. */
  reviewRows: Map<string, string>;
  activeReviewRow?: string;
  onOpenSuggestion: (suggestionId: string) => void;
  onOpenComments: () => void;
  onActiveClause: (clause: ActiveClause | null) => void;
  /** Bumped when the toolbar is used with no clause open: opens the selected (or first) clause. */
  activateRequest?: number;
  /** Rendered under the page, inside the paper card. */
  footer?: ReactNode;
  /** The questionnaire input being filled: its clauses are highlighted and scrolled to. */
  activeTarget?: string | null;
}

/** Marks the formatting toolbar; focus moving there keeps the clause in edit mode. */
export const FORMAT_TOOLBAR_ATTR = 'data-format-toolbar';

const STYLE_CLASS: Record<ClauseStyle, string> = {
  p: BLOCK_CLASS.p,
  heading: BLOCK_CLASS.heading,
  sub: BLOCK_CLASS.sub,
};

/** Puts the caret at the end of a clause that just became editable. */
function focusAtEnd(element: HTMLElement) {
  element.focus();
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/**
 * Centre pane of the editor. Clauses render from the template until edited; clicking a clause
 * turns it into editable rich text the formatting toolbar acts on. "Edit langsung" saves the
 * change into the document, "Sarankan perubahan" keeps it as a tracked suggestion.
 */
export function EditableDocument({
  template,
  draft,
  conflicts,
  editMode,
  zoom,
  selected,
  onSelect,
  onCommit,
  onDecide,
  onJump,
  reviewRows,
  activeReviewRow,
  onOpenSuggestion,
  onOpenComments,
  onActiveClause,
  activateRequest,
  footer,
  activeTarget,
}: EditableDocumentProps) {
  const { copy } = usePreviewCopy();
  const { copy: draftingCopy } = useDraftingLanguage();
  const [editing, setEditing] = useState<string | null>(null);
  const primary = draft.meta.language;
  const langs: Locale[] =
    draft.previewMode === 'bilingual' ? [primary, primary === 'id' ? 'en' : 'id'] : [primary];
  const rows = expandRows(template, draft, conflicts);
  const highlighted = new Set(
    activeTarget
      ? rows
          .filter((row) => rowTargets(row, template, draft, primary).has(activeTarget))
          .map((row) => row.key)
      : [],
  );
  const firstHighlighted = rows.find((row) => highlighted.has(row.key))?.key;

  // Only when the focus moves, not on every keystroke.
  useEffect(() => {
    if (!firstHighlighted) return;
    document
      .getElementById(`row-${firstHighlighted}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTarget]);

  // The toolbar asked for a clause: open the selected one, else the first editable clause.
  useEffect(() => {
    if (!activateRequest) return;
    const editable = (row: Row) => draft.edits[editKey(row, primary)]?.mode !== 'suggest';
    const row = rows.find((r) => r.key === selected?.rowKey && editable(r)) ?? rows.find(editable);
    if (!row) return;
    const key = editKey(row, primary);
    const text =
      draft.edits[key]?.text ??
      clausePlainText(row.block[primary], {
        template,
        draft,
        lang: primary,
        party: row.party,
      });
    onSelect({ rowKey: row.key, editKey: key, lang: primary, text });
    setEditing(key);
    // Runs once per request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activateRequest]);

  const openComments = (row: Row) =>
    draft.comments.filter((comment) => comment.rowKey === row.key && !comment.resolved).length;

  const renderClause = (row: Row, lang: Locale) => {
    const key = editKey(row, lang);
    const edit = draft.edits[key];
    const ctx = { template, draft, lang, party: row.party };
    const original = clausePlainText(row.block[lang], ctx);
    const blockClass = edit?.style ? STYLE_CLASS[edit.style] : BLOCK_CLASS[row.block.type];
    const className = cn(blockClass, 'outline-none');

    if (edit?.mode === 'suggest') {
      return (
        <p key={key} lang={lang} className={className}>
          <del className="text-error-600">{edit.original}</del>{' '}
          <ins className="text-success-700 underline decoration-dotted">{edit.text}</ins>
          <span className="ml-1 inline-flex gap-0.5 align-middle font-sans">
            <button
              type="button"
              aria-label={copy.accept}
              onClick={() => onDecide(key, true)}
              className="text-success-700 hover:bg-success-50 rounded p-0.5"
            >
              <Check className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={copy.reject}
              onClick={() => onDecide(key, false)}
              className="text-error-600 hover:bg-error-50 rounded p-0.5"
            >
              <X className="size-3.5" />
            </button>
          </span>
        </p>
      );
    }

    const current = edit?.text ?? original;
    if (editing === key) {
      const baseStyle: ClauseStyle =
        row.block.type === 'heading' || row.block.type === 'sub' ? row.block.type : 'p';
      const commit = (html: string, style: ClauseStyle) => {
        const text = htmlToText(html);
        const formatted = hasFormatting(html) ? html : undefined;
        const pickedStyle = style === baseStyle && !edit?.style ? undefined : style;
        const unchanged =
          text.trim() === current.trim() && formatted === edit?.html && pickedStyle === edit?.style;
        if (unchanged) return;
        onCommit(
          key,
          { text, html: formatted, style: pickedStyle },
          editMode === 'suggest' ? current : original,
        );
      };
      return (
        <ClauseEditor
          key={`${key}-editing`}
          lang={lang}
          label={copy.editClause}
          html={edit?.html ?? escapeHtml(current)}
          initialStyle={edit?.style ?? baseStyle}
          blockClass={BLOCK_CLASS[row.block.type]}
          baseStyle={edit?.style ? undefined : baseStyle}
          onActive={onActiveClause}
          onCancel={() => setEditing(null)}
          // A suggestion replaces the editor when committed, so it only commits on blur.
          onFlush={editMode === 'suggest' ? undefined : commit}
          onDone={(html, style) => {
            setEditing(null);
            commit(html, style);
          }}
        />
      );
    }

    const startEditing = () => {
      onSelect({ rowKey: row.key, editKey: key, lang, text: current });
      setEditing(key);
    };
    if (edit?.html) {
      return (
        <div
          key={`${key}-view`}
          lang={lang}
          onClick={startEditing}
          className={cn(className, 'cursor-text')}
          // Sanitized on save and again here: only formatting tags and vetted styles remain.
          dangerouslySetInnerHTML={{ __html: sanitizeClauseHtml(edit.html) }}
        />
      );
    }
    return (
      <p
        key={`${key}-view`}
        lang={lang}
        onClick={startEditing}
        className={cn(className, 'cursor-text')}
      >
        {edit ? edit.text : <Clause text={row.block[lang]} ctx={ctx} onJump={onJump} />}
      </p>
    );
  };

  return (
    <div className="min-h-0 flex-1 overflow-auto pb-4">
      <div
        style={{ zoom: zoom / 100 }}
        className={cn(
          'shadow-elevation-1 mx-auto flex w-full flex-col bg-white',
          langs.length > 1 ? 'max-w-[1040px]' : 'max-w-[568px]',
        )}
      >
        <article
          aria-label={template.name[primary]}
          className="flex flex-col gap-3.5 px-10 pb-10 pt-12 font-serif leading-[2] text-neutral-800"
        >
          {rows.map((row) => {
            const commentCount = openComments(row);
            const suggestionId = reviewRows.get(row.key);
            return (
              <div key={row.key} id={`row-${row.key}`} className="relative scroll-mt-6">
                <div
                  data-review={suggestionId ? 'pending' : undefined}
                  className={cn(
                    '-mx-3 rounded px-3 transition-colors',
                    langs.length > 1 && 'grid grid-cols-2 gap-6',
                    selected?.rowKey === row.key || highlighted.has(row.key)
                      ? 'bg-progress-50'
                      : suggestionId
                        ? 'bg-warning-50'
                        : 'hover:bg-neutral-50',
                    suggestionId && 'border-warning-500 -ml-[15px] border-l-[3px]',
                    activeReviewRow === row.key && 'ring-warning-500 ring-1',
                    row.block.type === 'center' && '-my-3',
                  )}
                >
                  {langs.map((lang) => renderClause(row, lang))}
                </div>
                {suggestionId && (
                  <button
                    type="button"
                    aria-label={copy.aiSuggestion}
                    onClick={() => onOpenSuggestion(suggestionId)}
                    className={cn(
                      'text-warning-700 bg-warning-50 border-warning-100 absolute -right-12 flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-sans text-[10px]',
                      commentCount > 0 ? 'top-6' : 'top-0',
                    )}
                  >
                    <Sparkles className="size-3" />
                    AI
                  </button>
                )}
                {commentCount > 0 && (
                  <button
                    type="button"
                    onClick={onOpenComments}
                    className="text-warning-700 bg-warning-50 absolute -right-12 top-0 flex items-center gap-1 rounded-full px-1.5 py-0.5 font-sans text-[10px]"
                  >
                    <MessageSquare className="size-3" />
                    {commentCount}
                  </button>
                )}
                {row.conflictNpwp && (
                  <p className="bg-warning-50 border-warning-100 text-warning-700 mt-2 rounded-lg border p-3 font-sans text-[10px] leading-[1.7]">
                    <strong>{draftingCopy.dataConflicts}</strong>{' '}
                    {draftingCopy.npwpConflict(row.conflictNpwp)}
                  </p>
                )}
              </div>
            );
          })}
        </article>
        {footer}
      </div>
    </div>
  );
}

/**
 * One clause in edit mode. Its markup is seeded once and then owned by the browser, so React
 * never reconciles what the user typed or formatted. Blur commits and closes the edit; autosave
 * flushes it in place, leaving the text and caret alone.
 */
function ClauseEditor({
  lang,
  label,
  html,
  initialStyle,
  blockClass,
  baseStyle,
  onActive,
  onCancel,
  onFlush,
  onDone,
}: {
  lang: Locale;
  label: string;
  html: string;
  initialStyle: ClauseStyle;
  blockClass: string;
  /** The template's own style; while it is picked the template class applies unchanged. */
  baseStyle?: ClauseStyle;
  onActive: (clause: ActiveClause | null) => void;
  onCancel: () => void;
  onFlush?: (html: string, style: ClauseStyle) => void;
  onDone: (html: string, style: ClauseStyle) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState(initialStyle);
  const styleRef = useRef(style);
  styleRef.current = style;
  const onFlushRef = useRef(onFlush);
  onFlushRef.current = onFlush;
  const finished = useRef(false);

  // Seeded once per edit session: the HTML prop is only the starting point.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.innerHTML = sanitizeClauseHtml(html);
    focusAtEnd(element);
    return () => onActive(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (ref.current) onActive({ element: ref.current, style, setStyle, flush });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style]);

  // Reads refs only, so the copy handed to onActive stays current.
  function flush() {
    if (finished.current || !ref.current) return;
    onFlushRef.current?.(sanitizeClauseHtml(ref.current.innerHTML), styleRef.current);
  }

  const finish = () => {
    if (finished.current || !ref.current) return;
    finished.current = true;
    onDone(sanitizeClauseHtml(ref.current.innerHTML), styleRef.current);
  };

  return (
    <div
      ref={ref}
      lang={lang}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={label}
      aria-multiline="true"
      onBlur={(event) => {
        const next = event.relatedTarget as HTMLElement | null;
        // Focus moving into the toolbar (a style menu, a swatch) keeps the edit open.
        if (next?.closest(`[${FORMAT_TOOLBAR_ATTR}]`)) return;
        finish();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          finished.current = true;
          onCancel();
        }
      }}
      className={cn(
        style === baseStyle ? blockClass : STYLE_CLASS[style],
        'ring-brand-accent rounded-sm bg-white outline-none ring-1',
      )}
    />
  );
}
