import { useEffect, useRef, useState } from 'react';
import { Button, Textarea } from '@business-control-ui/ui';
import type { DraftEditor, WordComment } from './document-editor';

export type WordCommentCopy = Record<
  | 'wordComments'
  | 'loadingComments'
  | 'changeError'
  | 'resolved'
  | 'unknownAuthor'
  | 'reopen'
  | 'resolve'
  | 'reply'
  | 'noComments'
  | 'replying'
  | 'cancelReply'
  | 'addComment'
  | 'commentPlaceholder'
  | 'selectTextToComment'
  | 'selectedText'
  | 'hideComment'
  | 'send',
  string
>;

export function WordComments({
  editor,
  currentUser,
  copy,
  locale,
  readOnly,
  onCount,
  onComposerFocus,
  onCommentCreated,
  hasCommentSelection = true,
  selectedText,
  selectedCommentId,
  onSelectedCommentChange,
}: {
  editor?: DraftEditor | null;
  currentUser: { role: 'owner' | 'editor' | 'commenter' | 'viewer'; email: string };
  copy: WordCommentCopy;
  locale: 'en' | 'id';
  readOnly: boolean;
  onCount: (count: number) => void;
  onComposerFocus?: () => void;
  onCommentCreated?: () => void;
  hasCommentSelection?: boolean;
  selectedText?: string;
  selectedCommentId?: string | null;
  onSelectedCommentChange?: (id: string | null) => void;
}) {
  const [comments, setComments] = useState<WordComment[]>([]);
  const commentElements = useRef(new Map<string, HTMLElement>());
  const [body, setBody] = useState('');
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [error, setError] = useState('');
  const canComment = !readOnly && currentUser.role !== 'viewer';
  const canManage = ['owner', 'editor'].includes(currentUser.role);
  useEffect(() => {
    if (!editor) return;
    return editor.observeComments((items) => {
      setComments(items);
      onCount(items.filter((item) => !item.parentCommentId && item.status !== 'resolved').length);
    });
  }, [editor, onCount]);
  const run = (action: () => void) => {
    setError('');
    try {
      action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.changeError);
    }
  };
  const roots = comments.filter((item) => !item.parentCommentId);
  const selectComment = (id: string) => {
    onSelectedCommentChange?.(id);
    editor?.selectComment(id);
  };
  const selectedRootId = selectedCommentId
    ? (comments.find((item) => item.id === selectedCommentId)?.parentCommentId ?? selectedCommentId)
    : null;
  useEffect(() => {
    if (selectedRootId) {
      commentElements.current
        .get(selectedRootId)
        ?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }
  }, [comments, selectedRootId]);

  return (
    <section
      aria-label={copy.wordComments}
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    >
      {!editor && (
        <p role="status" className="shrink-0">
          {copy.loadingComments}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mb-3 shrink-0 break-words text-xs text-red-700 [overflow-wrap:anywhere]"
        >
          {error}
        </p>
      )}
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
        {roots.map((comment) => (
          <article
            key={comment.id}
            ref={(element) => {
              if (element) commentElements.current.set(comment.id, element);
              else commentElements.current.delete(comment.id);
            }}
            aria-current={comment.id === selectedRootId ? 'true' : undefined}
            className={`relative mb-3 min-w-0 max-w-full rounded-xl border p-4 transition-colors duration-200 ${comment.id === selectedRootId ? 'border-blue-400 bg-blue-50 ring-1 ring-blue-200' : 'border-neutral-200'} ${comment.status === 'resolved' && comment.id !== selectedRootId ? 'opacity-60' : ''}`}
          >
            <button
              type="button"
              aria-label={`${comment.creatorName || comment.creatorEmail || copy.unknownAuthor}: ${comment.anchoredText || comment.text}`}
              disabled={comment.status === 'resolved'}
              className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed"
              onClick={() => selectComment(comment.id)}
            />
            <div className="pointer-events-none relative z-10">
              <p className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">
                {comment.creatorName || comment.creatorEmail || copy.unknownAuthor}
              </p>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                {comment.createdTime && (
                  <time className="text-[11px] text-neutral-500">
                    {new Date(comment.createdTime).toLocaleString(
                      locale === 'id' ? 'id-ID' : 'en-GB',
                    )}
                  </time>
                )}
                {canComment &&
                  (canManage ||
                    (comment.creatorEmail &&
                      comment.creatorEmail.toLowerCase() === currentUser.email.toLowerCase())) && (
                    <Button
                      size="xs"
                      variant="outline-dark"
                      aria-label={comment.status === 'resolved' ? copy.reopen : copy.resolve}
                      className="pointer-events-auto relative z-10 ml-auto shrink-0 whitespace-nowrap"
                      onClick={() =>
                        run(() => editor?.resolveComment(comment.id, comment.status !== 'resolved'))
                      }
                    >
                      {comment.status === 'resolved' ? copy.reopen : copy.resolve}
                    </Button>
                  )}
              </div>
              {comment.anchoredText && (
                <span className="mt-2 block min-w-0 max-w-full truncate rounded bg-neutral-100 px-2 py-1 text-xs">
                  {comment.anchoredText}
                </span>
              )}
              {comment.status === 'resolved' && (
                <p className="mt-2 text-xs text-neutral-500">{copy.resolved}</p>
              )}
              <p className="mt-3 min-w-0 whitespace-pre-wrap break-words text-xs leading-5 [overflow-wrap:anywhere]">
                {comment.text}
              </p>
              {comments
                .filter((reply) => reply.parentCommentId === comment.id)
                .map((reply) => (
                  <div key={reply.id} className="mt-3 min-w-0 border-l-2 border-neutral-200 pl-3">
                    <p className="min-w-0 text-xs font-medium [overflow-wrap:anywhere]">
                      {reply.creatorName || reply.creatorEmail || copy.unknownAuthor}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-xs [overflow-wrap:anywhere]">
                      {reply.text}
                    </p>
                  </div>
                ))}
              {canComment && comment.status !== 'resolved' && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="pointer-events-auto mt-2"
                  onClick={() => {
                    setReplyTo(comment.id);
                    setComposerExpanded(true);
                  }}
                >
                  {copy.reply}
                </Button>
              )}
            </div>
          </article>
        ))}
        {editor && !roots.length && (
          <p className="py-4 text-center text-sm text-neutral-500">{copy.noComments}</p>
        )}
      </div>
      {canComment && (
        <form
          className="mt-3 min-w-0 shrink-0 border-t border-neutral-200 bg-white pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => {
              if (!editor) throw new Error(copy.loadingComments);
              if (replyTo) editor.replyComment(replyTo, body.trim());
              else {
                editor.createComment(body.trim());
                onCommentCreated?.();
              }
              setBody('');
              setReplyTo(null);
              setComposerExpanded(false);
            });
          }}
        >
          {replyTo && (
            <div className="mb-2 flex items-center justify-between text-xs">
              {copy.replying}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setReplyTo(null);
                  setComposerExpanded(false);
                }}
              >
                {copy.cancelReply}
              </Button>
            </div>
          )}
          {!replyTo && !hasCommentSelection && (
            <p className="mb-3 rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-900">
              {copy.selectTextToComment}
            </p>
          )}
          {(replyTo || hasCommentSelection) && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline-dark"
                className="mb-2 w-full lg:hidden"
                aria-expanded={composerExpanded}
                onClick={() => setComposerExpanded((expanded) => !expanded)}
              >
                {composerExpanded ? copy.hideComment : replyTo ? copy.reply : copy.addComment}
              </Button>
              <div className={composerExpanded ? '' : 'hidden lg:block'}>
                {!replyTo && selectedText && (
                  <div className="mb-3 min-w-0 rounded-md bg-neutral-100 px-3 py-2">
                    <p className="text-xs font-medium text-neutral-600">{copy.selectedText}</p>
                    <blockquote className="mt-1 line-clamp-2 text-sm text-neutral-900 [overflow-wrap:anywhere]">
                      {selectedText}
                    </blockquote>
                  </div>
                )}
                <Textarea
                  aria-label={replyTo ? copy.reply : copy.addComment}
                  placeholder={copy.commentPlaceholder}
                  rows={2}
                  className="min-w-0"
                  value={body}
                  maxLength={10000}
                  onFocus={onComposerFocus}
                  onChange={(event) => setBody(event.target.value)}
                />
                <Button
                  type="submit"
                  className="mt-2 rounded-full"
                  disabled={!editor || !body.trim() || (!replyTo && !hasCommentSelection)}
                >
                  {copy.send}
                </Button>
              </div>
            </>
          )}
        </form>
      )}
    </section>
  );
}
