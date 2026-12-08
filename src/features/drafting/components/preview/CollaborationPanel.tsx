import { useState } from 'react';
import { Button, cn } from '@business-control-ui/ui';
import { useEditorCopy } from '../../editor-i18n';
import { usePreviewCopy } from '../../preview-i18n';
import type { Draft } from '../../types';
import { fmtDateTime } from '../../utils';
import type { SelectedClause } from './assistant';

export type CollabTab = 'comments' | 'versions' | 'changes';

interface CollaborationPanelProps {
  draft: Draft;
  tab: CollabTab;
  selected: SelectedClause | null;
  onTab: (tab: CollabTab) => void;
  onComment: (text: string, onClause: boolean) => void;
  onToggleComment: (commentId: string) => void;
  onSaveVersion: () => void;
  onDecide: (key: string, accept: boolean) => void;
}

/**
 * Right card: comments, versions and changes (document-automation's CollaborationPanel) under
 * a segmented tab bar with counts.
 */
export function CollaborationPanel({
  draft,
  tab,
  selected,
  onTab,
  onComment,
  onToggleComment,
  onSaveVersion,
  onDecide,
}: CollaborationPanelProps) {
  const { copy, locale } = usePreviewCopy();
  const { copy: editorCopy } = useEditorCopy();
  const [text, setText] = useState('');
  const [onClause, setOnClause] = useState(true);
  const edits = Object.entries(draft.edits);
  const openComments = draft.comments.filter((comment) => !comment.resolved).length;
  const tabs: Array<[CollabTab, string, number]> = [
    ['comments', copy.comments, openComments],
    ['versions', copy.versions, draft.versions.length],
    ['changes', copy.changes, edits.length],
  ];

  return (
    <section aria-label={copy.collaboration} className="flex min-h-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label={copy.collabTabs}
        className="flex shrink-0 gap-0.5 overflow-x-auto rounded-xl bg-neutral-100 p-1"
      >
        {tabs.map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => onTab(key)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-sm',
              tab === key
                ? 'shadow-elevation-1 bg-white font-medium text-neutral-900'
                : 'text-neutral-600 hover:text-neutral-900',
            )}
          >
            {editorCopy.tabCount(label, count)}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-4">
        {tab === 'comments' && (
          <>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!text.trim()) return;
                onComment(text.trim(), Boolean(selected) && onClause);
                setText('');
              }}
              className="flex flex-col gap-2"
            >
              <textarea
                aria-label={copy.commentPlaceholder}
                rows={2}
                value={text}
                placeholder={copy.commentPlaceholder}
                onChange={(event) => setText(event.target.value)}
                className="focus:border-brand-accent rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                {selected ? (
                  <label className="flex items-center gap-1.5 text-xs text-neutral-600">
                    <input
                      type="checkbox"
                      checked={onClause}
                      onChange={(event) => setOnClause(event.target.checked)}
                    />
                    {copy.commentOnClause}
                  </label>
                ) : (
                  <span />
                )}
                <Button type="submit" size="xs" variant="primary" disabled={!text.trim()}>
                  {copy.post}
                </Button>
              </div>
            </form>
            {draft.comments.length === 0 && (
              <p className="pt-6 text-center text-xs text-neutral-500">{copy.noComments}</p>
            )}
            {[...draft.comments].reverse().map((comment) => (
              <article
                key={comment.id}
                className={cn(
                  'border-border-default flex flex-col gap-3 rounded-2xl border p-4 text-sm',
                  comment.resolved && 'opacity-60',
                )}
              >
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-neutral-900">{comment.author}</p>
                  <div className="flex items-center justify-between gap-2">
                    <time dateTime={comment.at} className="text-xs text-neutral-600">
                      {fmtDateTime(comment.at, locale)}
                    </time>
                    <button
                      type="button"
                      onClick={() => onToggleComment(comment.id)}
                      className="border-border-strong shrink-0 rounded-full border px-3 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                    >
                      {comment.resolved ? copy.reopen : editorCopy.markAsDone}
                    </button>
                  </div>
                </div>
                {comment.quote && (
                  <p className="truncate rounded-md bg-neutral-100 px-2 py-1 text-xs text-neutral-800">
                    {comment.quote}
                  </p>
                )}
                <p className="leading-5 text-neutral-800">{comment.text}</p>
              </article>
            ))}
          </>
        )}

        {tab === 'versions' && (
          <>
            <Button variant="outline" size="sm" className="rounded-full" onClick={onSaveVersion}>
              {copy.saveCurrentVersion}
            </Button>
            <p className="text-xs leading-5 text-neutral-500">{copy.versionsHelp}</p>
            <ul className="flex flex-col gap-2">
              <li className="border-brand-accent bg-progress-50 rounded-lg border px-3 py-2 text-xs font-medium">
                {copy.currentVersion}
              </li>
              {draft.versions.map((version) => (
                <li
                  key={version.id}
                  className="border-border-default flex justify-between rounded-lg border px-3 py-2 text-xs"
                >
                  {version.label}
                  <span className="text-xs text-neutral-500">
                    {fmtDateTime(version.at, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === 'changes' && (
          <>
            {edits.length === 0 && (
              <p className="pt-6 text-center text-xs text-neutral-500">{copy.noChanges}</p>
            )}
            {edits.map(([key, edit]) => (
              <article
                key={key}
                className="border-border-default flex flex-col gap-1.5 rounded-xl border p-3 text-xs"
              >
                <p className="flex justify-between gap-2 text-neutral-500">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-medium',
                      edit.mode === 'suggest'
                        ? 'bg-warning-100 text-warning-700'
                        : 'bg-success-100 text-success-700',
                    )}
                  >
                    {edit.mode === 'suggest' ? copy.suggestedChange : copy.directChange}
                  </span>
                  {edit.author} · {fmtDateTime(edit.at, locale)}
                </p>
                <del className="text-error-600 line-clamp-2 font-serif">{edit.original}</del>
                <ins className="text-success-700 line-clamp-3 font-serif no-underline">
                  {edit.text}
                </ins>
                {edit.mode === 'suggest' && (
                  <div className="flex gap-2 pt-1">
                    <Button size="xs" variant="primary" onClick={() => onDecide(key, true)}>
                      {copy.accept}
                    </Button>
                    <Button
                      size="xs"
                      variant="outline-secondary"
                      onClick={() => onDecide(key, false)}
                    >
                      {copy.reject}
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
