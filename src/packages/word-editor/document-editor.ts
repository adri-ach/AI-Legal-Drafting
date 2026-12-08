import type { SuperDoc } from 'superdoc';
import { contentSnapshot } from './content-snapshot';
import type { SelectionTarget, SuperDocUI } from 'superdoc/ui';
import { SAMPLE_HTML, sectionHtml, type SectionInput } from './section-content';
import {
  readSections,
  sectionAtPosition,
  insertBelowSection,
  moveDocumentSection,
  deleteDocumentSection,
  type DocumentSection,
} from './document-sections';
export type { SectionInput } from './section-content';
export type { DocumentSection } from './document-sections';
import {
  resolvePluginAnchor,
  validatePluginTarget,
  type PluginDocumentBlock,
} from './plugin-anchors';

export type PluginDocumentSnapshot = {
  revision: string;
  editorRevision: number;
  blocks: PluginDocumentBlock[];
  coverage: { region: string; complete: true; tableBlocks: number };
  selection: { target: SelectionTarget; text: string } | null;
};
export type PluginProperFormatBlock = {
  anchorId: string;
  text: string;
  kind: string;
  styleId?: string;
  alignment?: string;
  inTable?: boolean;
  inExhibit?: boolean;
  hasField?: boolean;
};
export type PluginProperFormatContext = {
  revision: string;
  dominantStyleId?: string;
  trackedChangeCount: number;
  blocks: PluginProperFormatBlock[];
};

export type PluginCleanCopyOptions = {
  acceptAllChanges: boolean;
  removeComments: boolean;
};

type DerivedCopyInput =
  | {
      kind: 'redact';
      targets: Array<{ index: number; text: string; start: number; end: number }>;
    }
  | {
      kind: 'format';
      styleId: string;
      targets: Array<{ index: number; text: string }>;
    }
  | ({ kind: 'clean' } & PluginCleanCopyOptions);
export type PluginReplacement = {
  anchorId: string;
  expectedText: string;
  proposedText: string;
  expectedRevision: string;
  target?: SelectionTarget;
};
export type PluginInsertion = {
  text: string;
  expectedRevision: string;
  target?: SelectionTarget;
};
type StructuralReplacement = Extract<
  Parameters<NonNullable<SuperDoc['activeEditor']>['doc']['replace']>[0],
  { content: unknown }
>;
export type PluginFormattedReplacement = {
  expectedText: string;
  expectedRevision: string;
  target: SelectionTarget;
  content: StructuralReplacement['content'];
};
export type PluginFormattedInsertion = {
  expectedRevision: string;
  target: SelectionTarget;
  content: StructuralReplacement['content'];
};

export type EditorAction =
  | {
      kind: 'replace';
      anchorId: string;
      expectedText: string;
      proposedText: string;
      target: SelectionTarget;
    }
  | { kind: 'insert'; text: string; target: SelectionTarget }
  | {
      kind: 'formattedReplace';
      expectedText: string;
      target: SelectionTarget;
      content: StructuralReplacement['content'];
    }
  | { kind: 'formattedInsert'; target: SelectionTarget; content: StructuralReplacement['content'] }
  | { kind: 'comment'; target: SelectionTarget; expectedText: string; text: string }
  | { kind: 'changeDecision'; changeId: string; decision: 'accept' | 'reject' };

export type TrackedChange = ReturnType<SuperDocUI['trackChanges']['getSnapshot']>['items'][number];

export type SectionRect = { top: number; left: number; width: number; height: number };
export type SectionGeometry = {
  boxes: SectionRect[];
  toolbar: { top: number; left: number; width: number };
};
export type WordComment = ReturnType<SuperDocUI['comments']['getSnapshot']>['items'][number];

export interface DraftEditor {
  readonly revision: number;
  capturePluginContext(): PluginDocumentSnapshot;
  captureProperFormatContext(): PluginProperFormatContext;
  createProperFormatCopy(
    styleId: string,
    targets: Array<{ anchorId: string; text: string }>,
    expectedRevision: string,
  ): Promise<Blob>;
  createCleanCopy(
    options: PluginCleanCopyOptions,
    expectedRevision: string,
    signal?: AbortSignal,
  ): Promise<Blob>;
  createRedactedCopy(
    targets: Array<{ anchorId: string; text: string; start: number; end: number }>,
    expectedRevision: string,
    signal?: AbortSignal,
  ): Promise<Blob>;
  applyPluginReplacement(replacement: PluginReplacement): void;
  applyPluginInsertion(insertion: PluginInsertion): void;
  applyPluginFormattedReplacement(replacement: PluginFormattedReplacement): void;
  applyPluginFormattedInsertion(insertion: PluginFormattedInsertion): void;
  applyPluginActions(actions: EditorAction[], expectedRevision: string): Promise<void>;
  selectSection(id: string): Promise<void>;
  /** Selects the section holding the Nth body paragraph (1-based, the server's `pN` review anchors). */
  selectParagraph(index: number): Promise<void>;
  insertSection(input: SectionInput, belowId?: string): Promise<void>;
  moveSection(id: string, direction: 'up' | 'down'): Promise<void>;
  deleteSection(id: string): void;
  setReview(review: boolean): void;
  setLocked(value: boolean): void;
  setCommenting(value: boolean): void;
  setTracking(enabled: boolean): void;
  decideChange(decision: 'accept' | 'reject', id?: string): void;
  download(name: string): Promise<void>;
  exportBlob(): Promise<Blob>;
  /** Replaces every `from` with `to` in the body (direct edit); returns how many were changed. */
  replaceText(from: string, to: string): number;
  observeComments(listener: (comments: WordComment[]) => void): () => void;
  commentSelectionRects(): ReturnType<SuperDocUI['selection']['getRects']>;
  commentSelectionText(): string;
  createComment(text: string): void;
  replyComment(id: string, text: string): void;
  resolveComment(id: string, resolved: boolean): void;
  selectComment(id: string): void;
  selectChange(id: string): void;
  destroy(): void;
}
type Callbacks = {
  signal: AbortSignal;
  onReady(): void;
  onChange(): void;
  onCommentChange?(): void;
  onActiveComments?(ids: string[]): void;
  onActiveChanges?(ids: string[]): void;
  onSelection(valid: boolean): void;
  onSections(sections: DocumentSection[]): void;
  onActiveSection(id: string | null): void;
  onGeometry(geometry: SectionGeometry | null): void;
  onError(message: string): void;
  onTrackedChanges?(changes: TrackedChange[]): void;
  user?: { name: string; email: string };
  readOnly?: boolean;
  canComment?: boolean;
  /** Opens this HTML when there is no `source` file (default: the sample document). */
  html?: string;
};

function assertNoManagedFieldMutation(
  editor: NonNullable<SuperDoc['activeEditor']>,
  target: SelectionTarget,
): void {
  if (target.start.kind !== 'text' || target.end.kind !== 'text') return;
  for (const control of editor.doc.contentControls?.list?.().items ?? []) {
    if (!control.properties.tag?.startsWith('bc-field:')) continue;
    const address = editor.doc.getNodeById({ nodeId: control.target.nodeId }).address;
    if (address.kind !== 'inline') continue;
    const { start, end } = address.anchor;
    if (start.blockId !== target.start.blockId || end.blockId !== target.end.blockId) continue;
    const overlaps =
      target.start.offset === target.end.offset
        ? target.start.offset >= start.offset && target.start.offset <= end.offset
        : target.start.offset < end.offset && target.end.offset > start.offset;
    if (overlaps) throw new Error('Managed fields can only be changed in Setup.');
  }
}

function commentThreadItems(items: readonly WordComment[]): WordComment[] {
  const roots = new Set(
    items
      .filter((item) => !item.parentCommentId && (!item.trackedChange || item.trackedChangeLink))
      .map((item) => item.id),
  );
  // SuperDoc marks linked comments and some replies as tracked changes.
  return items.filter(
    (item) =>
      !item.trackedChange || !!item.trackedChangeLink || roots.has(item.parentCommentId ?? ''),
  );
}

export async function mountEditor(
  host: HTMLElement,
  toolbar: HTMLElement,
  source: File | undefined,
  events: Callbacks,
  copyTransform?: DerivedCopyInput & { onError(error: Error): void },
): Promise<DraftEditor | null> {
  const [{ SuperDoc: SuperDocConstructor }, { createSuperDocUI }] = await Promise.all([
    import('superdoc'),
    import('superdoc/ui'),
  ]);
  if (events.signal.aborted) return null;
  let ui: SuperDocUI | null = null;
  const subscriptions: (() => void)[] = [];
  const nativeCommentListeners = new Set<() => void>();
  let initialized = false;
  let commentSnapshot = '';
  let clickedChangeIds: string[] | null = null;
  const snapshotComments = (items = ui?.comments.getSnapshot().items) =>
    JSON.stringify(
      commentThreadItems(items ?? []).map(({ id, parentCommentId, text, status }) => ({
        id,
        parentCommentId,
        text,
        status,
      })),
    );
  let destroyed = false;
  let reviewing = false;
  let locked = false;
  let tracking = false;
  let canComment = events.canComment ?? !events.readOnly;
  let editRevision = 0;
  let capturedTarget: SelectionTarget | null = null;
  let commentSelection: ReturnType<SuperDocUI['selection']['capture']> | null = null;
  let bodyEditor: SuperDoc['activeEditor'] = null;
  let sections: DocumentSection[] = [];
  let activeId: string | null = null;
  let frame = 0;
  let followingCaret = false;
  const overlayRoot = host.parentElement!;

  const measure = () => {
    frame = 0;
    if (destroyed || events.signal.aborted) return;
    // SuperDoc clears the link item's accessible label when the selection changes.
    toolbar
      .querySelector('[data-item="btn-link"]')
      ?.closest('[role="button"]')
      ?.setAttribute('aria-label', 'Link');
    const current = sections.find((section) => section.id === activeId);
    const presentation = bodyEditor?.presentationEditor;
    if (!current || !presentation || reviewing) {
      events.onGeometry(null);
      return;
    }
    try {
      const rects = presentation.getBodyRangeRects(
        current.from + 1,
        Math.max(current.from + 1, current.to - 1),
        overlayRoot,
      );
      const pages = new Map<number, { left: number; right: number; top: number; bottom: number }>();
      for (const rect of rects) {
        if (!Number.isFinite(rect.left) || !Number.isFinite(rect.top)) continue;
        const previous = pages.get(rect.pageIndex);
        pages.set(
          rect.pageIndex,
          previous
            ? {
                left: Math.min(previous.left, rect.left),
                right: Math.max(previous.right, rect.right),
                top: Math.min(previous.top, rect.top),
                bottom: Math.max(previous.bottom, rect.bottom),
              }
            : { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom },
        );
      }
      const boxes = [...pages.values()].map((rect) => ({
        left: rect.left - 8,
        top: rect.top - 8,
        width: Math.max(rect.right - rect.left + 16, 80),
        height: Math.max(rect.bottom - rect.top + 16, 32),
      }));
      if (!boxes.length) {
        events.onGeometry(null);
        return;
      }
      const rootRect = overlayRoot.getBoundingClientRect();
      const scroller = overlayRoot.parentElement!;
      const viewport = scroller.getBoundingClientRect();
      const visibleTop = viewport.top - rootRect.top;
      const visibleBottom = viewport.bottom - rootRect.top;
      const visible = boxes.find(
        (box) => box.top + box.height > visibleTop + 45 && box.top < visibleBottom,
      );
      if (!visible) {
        events.onGeometry({
          boxes,
          toolbar: { top: boxes[0].top - 48, left: boxes[0].left, width: boxes[0].width },
        });
        return;
      }
      events.onGeometry({
        boxes,
        toolbar: {
          top: Math.max(visible.top - 48, visibleTop + 8),
          left: Math.max(8, Math.min(visible.left, overlayRoot.clientWidth - 320)),
          width: Math.min(visible.width, overlayRoot.clientWidth - 16),
        },
      });
    } catch {
      events.onGeometry(null);
    }
  };
  const scheduleMeasure = () => {
    if (!frame && !destroyed) frame = requestAnimationFrame(measure);
  };
  const activate = (id: string | null) => {
    if (id !== activeId) {
      activeId = id;
      events.onActiveSection(id);
    }
    scheduleMeasure();
  };
  const refresh = () => {
    if (!bodyEditor || destroyed) return;
    sections = readSections(bodyEditor);
    events.onSections(sections);
    if (!sections.some((section) => section.id === activeId))
      activate(sections.find((section) => !section.isIntroduction)?.id ?? sections[0]?.id ?? null);
    scheduleMeasure();
  };
  const capture = (clearEmptySelection = false) => {
    if (!ui || !bodyEditor || !initialized || destroyed || events.signal.aborted) return;
    const story = bodyEditor.presentationEditor?.getActiveStoryLocator();
    if (story && story.storyType !== 'body') {
      capturedTarget = null;
      events.onSelection(false);
      activate(null);
      return;
    }
    const target = ui.selection.getSnapshot().selectionTarget;
    if (target) {
      commentSelection = ui.selection.capture();
      capturedTarget = { ...target, end: target.start };
      events.onSelection(true);
    } else if (clearEmptySelection) {
      commentSelection = null;
      events.onSelection(false);
    }
    if (followingCaret)
      activate(sectionAtPosition(sections, bodyEditor.state.selection.from)?.id ?? null);
    scheduleMeasure();
  };
  const rememberFocus = () => {
    followingCaret = true;
  };
  const activateCommentAtClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const commentAnchor =
      target.closest<HTMLElement>('[data-comment-ids]') ??
      document
        .elementFromPoint?.(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-comment-ids]');
    const commentIds = commentAnchor
      ?.getAttribute('data-comment-ids')
      ?.split(/[\s,]+/)
      .map((id) => id.trim())
      .filter(Boolean);
    if (commentIds?.length) events.onActiveComments?.(commentIds);
  };
  const activateChangeAtClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element) || target.closest('[data-comment-ids]')) return;
    const changeAnchor =
      target.closest<HTMLElement>('[data-track-change-ids]') ??
      document
        .elementFromPoint?.(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-track-change-ids]');
    const changeIds = (
      changeAnchor?.getAttribute('data-track-change-ids') ||
      changeAnchor?.getAttribute('data-track-change-id') ||
      ''
    )
      .split(/[\s,]+/)
      .map((id) => id.trim())
      .filter(Boolean);
    if (!changeIds.length) {
      clickedChangeIds = null;
      events.onActiveChanges?.([]);
      return;
    }
    clickedChangeIds = changeIds;
    events.onActiveChanges?.(changeIds);
  };
  const rememberPoint = () => {
    clickedChangeIds = null;
    followingCaret = true;
    requestAnimationFrame(() => capture(true));
  };
  host.addEventListener('pointerdown', rememberFocus);
  host.addEventListener('pointerup', rememberPoint);
  host.addEventListener('click', activateCommentAtClick);
  host.addEventListener('click', activateChangeAtClick);
  host.addEventListener('keyup', rememberPoint);
  document.addEventListener('scroll', scheduleMeasure, true);
  window.addEventListener('resize', scheduleMeasure);
  const resize = new ResizeObserver(scheduleMeasure);
  resize.observe(host);

  const instance = new SuperDocConstructor({
    selector: host,
    toolbar: `#${toolbar.id}`,
    document: source,
    ...(source ? {} : { html: events.html ?? SAMPLE_HTML }),
    documentMode: events.readOnly ? 'viewing' : 'editing',
    role: events.readOnly && !events.canComment ? 'viewer' : 'editor',
    allowSelectionInViewMode: true,
    comments: { visible: true },
    user: events.user,
    telemetry: { enabled: false },
    rulers: false,
    useLayoutEngine: true,
    zoom: { mode: 'fit-width', fitWidth: { min: 25, max: 100, padding: 64 } },
    modules: {
      comments: { displayMode: 'inline' },
      contextMenu: {
        menuProvider: (_context, sections) =>
          sections
            .map((section) => ({
              ...section,
              items: section.items.filter(
                ({ id, label }) => !`${id} ${label}`.toLowerCase().includes('comment'),
              ),
            }))
            .filter(({ items }) => items.length),
      },
      toolbar: {
        responsiveToContainer: true,
        excludeItems: [
          'documentMode',
          'trackChanges',
          'acceptTrackedChangeBySelection',
          'rejectTrackedChangeOnSelection',
          'comment',
          'ai',
        ],
      },
    },
    onEditorCreate: ({ editor }) => {
      if (!bodyEditor) bodyEditor = editor;
    },
    onReady: ({ superdoc }) => {
      if (events.signal.aborted || destroyed) return;
      bodyEditor = superdoc.activeEditor ?? bodyEditor;
      const typingHost = bodyEditor?.view?.dom?.closest(
        '.presentation-editor__hidden-host-wrapper',
      );
      if (typingHost && !host.contains(typingHost)) host.appendChild(typingHost);
      ui = createSuperDocUI({ superdoc });
      commentSnapshot = snapshotComments();
      initialized = true;
      refresh();
      subscriptions.push(
        ui.selection.observe((snapshot) => {
          capture();
          events.onActiveComments?.(snapshot.activeCommentIds);
          const activeChangeIds = snapshot.activeChangeIds.length
            ? snapshot.activeChangeIds
            : (clickedChangeIds ?? snapshot.activeChangeIds);
          if (snapshot.activeChangeIds.length) clickedChangeIds = null;
          events.onActiveChanges?.(activeChangeIds);
        }),
        ui.viewport.observe(scheduleMeasure),
      );
      if (events.onCommentChange)
        subscriptions.push(
          ui.comments.observe(({ items }) => {
            const nextSnapshot = snapshotComments(items);
            if (nextSnapshot === commentSnapshot) return;
            commentSnapshot = nextSnapshot;
            editRevision += 1;
            events.onCommentChange?.();
          }),
        );
      if (events.onTrackedChanges)
        subscriptions.push(
          ui.trackChanges.observe(({ items }) => events.onTrackedChanges?.(items)),
        );
      if (copyTransform) {
        try {
          const editor = superdoc.activeEditor;
          if (!editor || !ui) throw new Error('The exported copy did not open.');
          if (copyTransform.kind === 'format') {
            for (const target of copyTransform.targets) {
              const block = editor.doc.extract({}).blocks[target.index];
              if (
                !block ||
                block.text !== target.text ||
                block.type !== 'paragraph' ||
                block.tableContext
              )
                throw new Error('The exported copy does not match its formatting preview.');
              const address = {
                target: {
                  kind: 'block' as const,
                  nodeType: 'paragraph' as const,
                  nodeId: block.nodeId,
                },
              };
              const reset = editor.doc.format.paragraph.resetDirectFormatting(address);
              if (!reset.success && !reset.failure.message.includes('produced no changes'))
                throw new Error(reset.failure.message);
              const styled = editor.doc.styles.paragraph.setStyle({
                ...address,
                styleId: copyTransform.styleId,
              });
              if (!styled.success) throw new Error(styled.failure.message);
            }
          } else if (copyTransform.kind === 'clean') {
            if (copyTransform.acceptAllChanges && ui.trackChanges.getSnapshot().total > 0) {
              const result = ui.trackChanges.acceptAll();
              if (!result.success)
                throw new Error(
                  result.failure?.message ?? 'Tracked changes could not be accepted.',
                );
            }
          } else {
            const blocks = editor.doc.extract({}).blocks;
            for (const target of [...copyTransform.targets].sort(
              (left, right) => right.index - left.index || right.start - left.start,
            )) {
              const block = blocks[target.index];
              if (
                !block ||
                block.type !== 'paragraph' ||
                block.tableContext ||
                block.text.slice(target.start, target.end) !== target.text
              )
                throw new Error('The redaction preview no longer matches the document.');
              const selection = {
                kind: 'selection' as const,
                start: { kind: 'text' as const, blockId: block.nodeId, offset: target.start },
                end: { kind: 'text' as const, blockId: block.nodeId, offset: target.end },
              };
              const result = editor.doc.replace(
                { target: selection, text: '[REDACTED]' },
                { changeMode: 'direct', expectedRevision: editor.doc.extract({}).revision },
              );
              if (!result.success)
                throw new Error(result.failure?.message ?? 'Selected text could not be removed.');
            }
          }
          if (
            copyTransform.kind === 'redact' ||
            (copyTransform.kind === 'clean' && copyTransform.removeComments)
          ) {
            for (const comment of ui.comments.getSnapshot().items) {
              const result = ui.comments.delete(comment.id);
              if (!result.success)
                throw new Error(result.failure?.message ?? 'Comments could not be removed.');
            }
          }
        } catch (error) {
          copyTransform.onError(error instanceof Error ? error : new Error(String(error)));
        }
      }
      events.onReady();
    },
    onEditorUpdate: () => {
      if (!initialized || destroyed || events.signal.aborted) return;
      editRevision += 1;
      refresh();
      if (!events.onCommentChange) events.onChange();
    },
    onTransaction: ({ transaction }) => {
      if (
        !events.onCommentChange ||
        !initialized ||
        destroyed ||
        events.signal.aborted ||
        !transaction.docChanged
      )
        return;
      if (
        contentSnapshot(transaction.before.toJSON()) !== contentSnapshot(transaction.doc.toJSON())
      )
        events.onChange();
    },
    onCommentsUpdate: ({ type }) => {
      if (
        !initialized ||
        destroyed ||
        events.signal.aborted ||
        !['add', 'update', 'deleted', 'resolved', 'reopened'].includes(type)
      )
        return;
      nativeCommentListeners.forEach((refresh) => refresh());
      if (events.onCommentChange) {
        if (type === 'update') return;
        editRevision += 1;
        events.onCommentChange();
        return;
      }
      editRevision += 1;
      events.onChange();
    },
    onContentError: () =>
      events.onError(
        'The DOCX could not be read. Try a standard, unencrypted .docx file or open the sample.',
      ),
    onException: () => {
      if (!initialized && !events.signal.aborted)
        events.onError('The document could not be opened. Try another DOCX or reset the sample.');
    },
  });

  const requireComments = () => {
    if (!initialized || destroyed || !ui) throw new Error('The document is not ready.');
    if (!canComment || locked) throw new Error('Comments are read-only.');
    return ui.comments;
  };
  const checkComment = (result: ReturnType<SuperDocUI['comments']['reply']>) => {
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The comment could not be added.');
  };
  const requireEditor = () => {
    if (!initialized || destroyed || !bodyEditor)
      throw new Error('Wait for the document to finish opening.');
    if (events.readOnly) throw new Error('You have read-only access to this document.');
    if (locked) throw new Error('Wait for the document update to finish.');
    if (reviewing) throw new Error('Return to editing to change the document.');
    return bodyEditor;
  };
  const scrollToPosition = async (position: number, end: number) => {
    const presentation = bodyEditor?.presentationEditor;
    const options = { block: 'center', behavior: 'auto' } as const;
    const scrolled = await presentation?.scrollToPositionAsync(position, {
      ...options,
      suppressSelectionSyncScroll: true,
    });
    if (scrolled) return;
    // Generated numbered headings can start before their first painted text position.
    const scroller = overlayRoot.parentElement!;
    const rect = presentation?.getBodyRangeRects(position, end, scroller)[0];
    if (!rect) throw new Error('This paragraph could not be located in the document.');
    scroller.scrollTo({
      top: scroller.scrollTop + rect.top - (scroller.clientHeight - rect.height) / 2,
      behavior: 'auto',
    });
  };
  const selectSection = async (id: string) => {
    const section = sections.find((item) => item.id === id);
    if (!section || !bodyEditor) return;
    followingCaret = false;
    activate(id);
    if (!reviewing)
      bodyEditor.commands.setTextSelection({ from: section.from + 1, to: section.from + 1 });
    await scrollToPosition(section.from + 1, section.to - 1);
    scheduleMeasure();
  };

  const exportBlob = async (): Promise<Blob> => {
    if (!initialized || destroyed) throw new Error('The document is not ready.');
    const blob = await instance.export({
      exportType: ['docx'],
      commentsType: 'external',
      triggerDownload: false,
      isFinalDoc: false,
    });
    if (!(blob instanceof Blob) || !blob.size)
      throw new Error('The editor returned an empty document.');
    return blob;
  };

  const createDerivedCopy = async (
    expectedRevision: string,
    fileName: string,
    transform: DerivedCopyInput,
    signal?: AbortSignal,
    staleMessage = 'The document changed while the copy was being prepared.',
  ): Promise<Blob> => {
    const editor = requireEditor();
    const assertSourceCurrent = () => {
      signal?.throwIfAborted();
      if (editor.doc.extract({}).revision !== expectedRevision) throw new Error(staleMessage);
    };
    assertSourceCurrent();
    const originalBlob = await exportBlob();
    assertSourceCurrent();
    const wrapper = document.createElement('div');
    const copyHost = document.createElement('div');
    const copyToolbar = document.createElement('div');
    copyToolbar.id = `derived-copy-${crypto.randomUUID()}`;
    wrapper.append(copyHost, copyToolbar);
    document.body.append(wrapper);
    const controller = new AbortController();
    let resolveReady: (() => void) | undefined;
    const abortCopy = () => {
      controller.abort();
      resolveReady?.();
    };
    signal?.addEventListener('abort', abortCopy, { once: true });
    let copyError: Error | undefined;
    const ready = new Promise<void>((resolve) => (resolveReady = resolve));
    let copy: DraftEditor | null = null;
    try {
      copy = await mountEditor(
        copyHost,
        copyToolbar,
        new File([originalBlob], fileName, { type: originalBlob.type }),
        {
          signal: controller.signal,
          onReady: () => resolveReady?.(),
          onChange: () => {},
          onSelection: () => {},
          onSections: () => {},
          onActiveSection: () => {},
          onGeometry: () => {},
          onError: (message) => (copyError = new Error(message)),
        },
        { ...transform, onError: (error) => (copyError = error) },
      );
      assertSourceCurrent();
      if (!copy) throw new Error('The derived copy could not be opened.');
      await ready;
      assertSourceCurrent();
      if (copyError) throw copyError;
      const copiedBlob = await copy.exportBlob();
      assertSourceCurrent();
      return copiedBlob;
    } finally {
      signal?.removeEventListener('abort', abortCopy);
      copy?.destroy();
      controller.abort();
      wrapper.remove();
    }
  };

  const createProperFormatCopy = async (
    styleId: string,
    targets: Array<{ anchorId: string; text: string }>,
    expectedRevision: string,
  ): Promise<Blob> => {
    const context = captureProperFormatContext();
    if (context.revision !== expectedRevision)
      throw new Error('The document changed. Refresh the formatting preview before applying it.');
    if (context.trackedChangeCount)
      throw new Error('Accept or reject tracked changes before applying Proper Format.');
    if (
      !styleId ||
      !targets.length ||
      new Set(targets.map(({ anchorId }) => anchorId)).size !== targets.length
    )
      throw new Error('The formatting preview is invalid.');
    const indexedTargets = targets.map(({ anchorId, text }) => {
      const index = context.blocks.findIndex((block) => block.anchorId === anchorId);
      const block = context.blocks[index];
      if (
        index < 0 ||
        !text ||
        !block ||
        block.text !== text ||
        block.kind !== 'paragraph' ||
        block.inTable ||
        block.hasField ||
        block.inExhibit
      )
        throw new Error('The formatting preview no longer matches the document.');
      return { index, text };
    });
    return createDerivedCopy(
      expectedRevision,
      'proper-format-copy.docx',
      { kind: 'format', styleId, targets: indexedTargets },
      undefined,
      'The document changed while the formatted copy was being prepared.',
    );
  };

  const createRedactedCopy = async (
    targets: Array<{ anchorId: string; text: string; start: number; end: number }>,
    expectedRevision: string,
    signal?: AbortSignal,
  ): Promise<Blob> => {
    const snapshot = bodyEditor?.doc.extract({});
    if (!snapshot || snapshot.revision !== expectedRevision)
      throw new Error('The document changed. Refresh the redaction preview before exporting.');
    if (snapshot.trackedChanges.length)
      throw new Error('Accept or reject tracked changes before redacting a copy.');
    if (!targets.length) throw new Error('Select at least one candidate to redact.');
    const indexedTargets = targets.map(({ anchorId, text, start, end }) => {
      const index = snapshot.blocks.findIndex(({ nodeId }) => nodeId === anchorId);
      const block = snapshot.blocks[index];
      if (
        !text ||
        !block ||
        block.type !== 'paragraph' ||
        block.tableContext ||
        start < 0 ||
        end <= start ||
        block.text.slice(start, end) !== text
      )
        throw new Error('The redaction preview no longer matches the document.');
      return { index, text, start, end };
    });
    const ranges = indexedTargets
      .map(({ index, start, end }) => ({ index, start, end }))
      .sort((left, right) => left.index - right.index || left.start - right.start);
    if (
      ranges.some(
        (range, index) =>
          index > 0 &&
          ranges[index - 1].index === range.index &&
          ranges[index - 1].end > range.start,
      )
    )
      throw new Error('Overlapping redaction candidates cannot be exported.');
    return createDerivedCopy(
      expectedRevision,
      'redacted-copy.docx',
      { kind: 'redact', targets: indexedTargets },
      signal,
      'The document changed while the redacted copy was being prepared.',
    );
  };

  const createCleanCopy = async (
    options: PluginCleanCopyOptions,
    expectedRevision: string,
    signal?: AbortSignal,
  ): Promise<Blob> => {
    if (!options.acceptAllChanges && !options.removeComments)
      throw new Error('Choose at least one clean-copy option.');
    return createDerivedCopy(
      expectedRevision,
      'clean-copy.docx',
      { kind: 'clean', ...options },
      signal,
    );
  };

  const capturePluginContext = (): PluginDocumentSnapshot => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    const currentSelection = editor.doc.selection.current({ includeText: true });
    const story = bodyEditor?.presentationEditor?.getActiveStoryLocator();
    const target =
      story?.storyType === 'body' || !story ? ui?.selection.getSnapshot().selectionTarget : null;
    return {
      revision: snapshot.revision,
      editorRevision: editRevision,
      blocks: snapshot.blocks.map(({ nodeId, text, tableContext, textSpans }) => {
        let offset = 0;
        const deletedRanges = textSpans?.flatMap((span) => {
          const start = offset;
          offset += span.text.length;
          return span.trackedChanges?.some((change) => change.type === 'delete')
            ? [{ start, end: offset }]
            : [];
        });
        return {
          nodeId,
          text,
          tableContext,
          ...(deletedRanges?.length ? { deletedRanges } : {}),
        };
      }),
      coverage: {
        region: story?.storyType ?? 'body',
        complete: true,
        tableBlocks: snapshot.blocks.filter(({ tableContext }) => !!tableContext).length,
      },
      selection: target ? { target, text: currentSelection.text ?? '' } : null,
    };
  };
  const captureProperFormatContext = (): PluginProperFormatContext => {
    const editor = requireEditor();
    const extracted = editor.doc.extract({});
    const document = editor.doc.get({ options: { includeResolved: true } });
    const documentInfo = editor.doc.info({});
    const dominantStyleId = documentInfo.defaults?.styleId;
    const hasUnmappedFields = documentInfo.counts.sdtFields > 0;
    const textByNode = new Map(extracted.blocks.map(({ nodeId, text }) => [nodeId, text]));
    const metadata = new Map<string, Omit<PluginProperFormatBlock, 'anchorId' | 'text'>>();
    let inExhibit = false;
    const hasField = (inlines: unknown[]): boolean =>
      inlines.some((inline) => {
        if (!inline || typeof inline !== 'object') return false;
        const item = inline as Record<string, unknown>;
        return (
          item.kind === 'sdt' ||
          item.kind === 'field' ||
          (Array.isArray(item.inlines) && hasField(item.inlines))
        );
      });

    for (const node of document.body) {
      if (node.kind === 'heading') {
        const text = node.id ? (textByNode.get(node.id) ?? '') : '';
        inExhibit =
          /^(?:exhibit|schedule|appendix|annex|lampiran)\b/i.test(text) ||
          (node.heading.level > 1 && inExhibit);
        if (node.id)
          metadata.set(node.id, {
            kind: 'heading',
            styleId: node.heading.styleRef,
            alignment: node.heading.resolved?.alignment ?? node.heading.props?.alignment,
            inExhibit,
          });
      } else if (node.kind === 'paragraph') {
        const text = node.id ? (textByNode.get(node.id) ?? '') : '';
        const isHeadingStyle = /^heading[1-6]$/i.test(node.paragraph.styleRef ?? '');
        if (isHeadingStyle && /^(?:exhibit|schedule|appendix|annex|lampiran)\b/i.test(text))
          inExhibit = true;
        else if (isHeadingStyle && !/^(?:heading[2-6])$/i.test(node.paragraph.styleRef ?? ''))
          inExhibit = false;
        if (node.id)
          metadata.set(node.id, {
            kind: isHeadingStyle ? 'heading' : 'paragraph',
            styleId: node.paragraph.styleRef,
            alignment: node.paragraph.resolved?.alignment ?? node.paragraph.props?.alignment,
            inExhibit,
            hasField: hasField(node.paragraph.inlines),
          });
      } else if (node.kind === 'list') {
        for (const item of node.list.items)
          if (item.id) metadata.set(item.id, { kind: 'listItem' });
      }
    }

    return {
      revision: extracted.revision,
      dominantStyleId,
      trackedChangeCount: extracted.trackedChanges.length,
      blocks: extracted.blocks.map((block) => {
        const details = metadata.get(block.nodeId);
        return {
          anchorId: block.nodeId,
          text: block.text,
          kind: details?.kind ?? block.type,
          ...(details?.styleId ? { styleId: details.styleId } : {}),
          ...(details?.alignment ? { alignment: details.alignment } : {}),
          ...(block.tableContext ? { inTable: true } : {}),
          ...(details?.inExhibit ? { inExhibit: true } : {}),
          ...(details?.hasField || (block.type === 'paragraph' && !details && hasUnmappedFields)
            ? { hasField: true }
            : {}),
        };
      }),
    };
  };
  const applyPluginReplacementBatch = (
    actions: Array<Extract<EditorAction, { kind: 'replace' }>>,
    expectedRevision: string,
  ) => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    if (snapshot.revision !== expectedRevision)
      throw new Error('The document changed. Refresh the proposal before applying it.');
    const ranges: Array<{ blockId: string; start: number; end: number }> = [];
    const steps = actions.map((action, index) => {
      const target = validatePluginTarget(snapshot.blocks, action.target, action.expectedText);
      if (
        !target ||
        target.start.kind !== 'text' ||
        target.end.kind !== 'text' ||
        !action.expectedText ||
        action.proposedText === action.expectedText ||
        action.proposedText.length > 20_000 ||
        /[\r\n]/.test(action.proposedText)
      )
        throw new Error(
          'A batch replacement target or value is missing, repeated, or unsupported.',
        );
      assertNoManagedFieldMutation(editor, target);
      const range = {
        blockId: target.start.blockId,
        start: target.start.offset,
        end: target.end.offset,
      };
      if (
        ranges.some(
          (other) =>
            other.blockId === range.blockId && range.start < other.end && other.start < range.end,
        )
      )
        throw new Error('Overlapping replacements cannot be applied together.');
      ranges.push(range);
      return {
        id: `replacement-${index}`,
        op: 'text.rewrite' as const,
        where: { by: 'target' as const, target },
        args: { replacement: { text: action.proposedText } },
      };
    });
    const plan = { atomic: true as const, changeMode: 'tracked' as const, expectedRevision, steps };
    const preview = editor.doc.mutations.preview(plan);
    if (!preview.valid)
      throw new Error(
        preview.failures?.[0]?.message ?? 'The replacement batch could not be applied.',
      );
    editor.doc.mutations.apply(plan);
  };

  const applyPluginReplacement = (replacement: PluginReplacement) => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    if (snapshot.revision !== replacement.expectedRevision)
      throw new Error('The document changed. Refresh the proposal before applying it.');
    if (!replacement.expectedText)
      throw new Error('The text anchor is missing, repeated, or unsupported.');
    const target = replacement.target
      ? validatePluginTarget(snapshot.blocks, replacement.target, replacement.expectedText)
      : resolvePluginAnchor(snapshot.blocks, replacement.expectedText, replacement.anchorId);
    if (!target) throw new Error('The text anchor is missing, repeated, or unsupported.');
    assertNoManagedFieldMutation(editor, target);
    const result = editor.doc.replace(
      { target, text: replacement.proposedText },
      { changeMode: 'tracked', expectedRevision: snapshot.revision },
    );
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The edit could not be applied.');
  };
  const applyPluginInsertion = (insertion: PluginInsertion) => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    if (snapshot.revision !== insertion.expectedRevision)
      throw new Error('The document changed. Refresh the proposal before applying it.');
    const target = insertion.target
      ? validatePluginTarget(snapshot.blocks, insertion.target, '')
      : null;
    if (!insertion.text.trim() || !target)
      throw new Error('The insertion text or point is missing or unsupported.');
    assertNoManagedFieldMutation(editor, target);
    const result = editor.doc.replace(
      { target, text: insertion.text },
      { changeMode: 'tracked', expectedRevision: snapshot.revision },
    );
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The draft could not be inserted.');
  };
  const applyPluginFormattedInsertion = (insertion: PluginFormattedInsertion) => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    if (snapshot.revision !== insertion.expectedRevision)
      throw new Error('The document changed. Refresh the proposal before applying it.');
    const target = validatePluginTarget(snapshot.blocks, insertion.target, '');
    if (!target) throw new Error('The insertion point is missing or unsupported.');
    assertNoManagedFieldMutation(editor, target);
    const result = editor.doc.replace(
      { target, content: insertion.content },
      { changeMode: 'tracked', expectedRevision: snapshot.revision },
    );
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The formatted insertion could not be applied.');
  };
  const applyPluginFormattedReplacement = (replacement: PluginFormattedReplacement) => {
    const editor = requireEditor();
    const snapshot = editor.doc.extract({});
    if (snapshot.revision !== replacement.expectedRevision)
      throw new Error('The document changed. Refresh the proposal before applying it.');
    const target = validatePluginTarget(
      snapshot.blocks,
      replacement.target,
      replacement.expectedText,
    );
    if (!target) throw new Error('The text anchor is missing, repeated, or unsupported.');
    assertNoManagedFieldMutation(editor, target);
    const result = editor.doc.replace(
      { target, content: replacement.content },
      { changeMode: 'tracked', expectedRevision: snapshot.revision },
    );
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The formatted edit could not be applied.');
  };

  const replaceText = (from: string, to: string): number => {
    const editor = requireEditor();
    if (!from || from === to) return 0;
    let changed = 0;
    const blocks = editor.doc.extract({}).blocks;
    for (const block of blocks) {
      if (block.type !== 'paragraph') continue;
      const starts: number[] = [];
      for (
        let at = block.text.indexOf(from);
        at !== -1;
        at = block.text.indexOf(from, at + from.length)
      )
        starts.push(at);
      // Back to front, so earlier offsets stay valid while the text length changes.
      for (const start of starts.reverse()) {
        const target = {
          kind: 'selection' as const,
          start: { kind: 'text' as const, blockId: block.nodeId, offset: start },
          end: { kind: 'text' as const, blockId: block.nodeId, offset: start + from.length },
        };
        assertNoManagedFieldMutation(editor, target);
        const result = editor.doc.replace(
          { target, text: to },
          { changeMode: 'direct', expectedRevision: editor.doc.extract({}).revision },
        );
        if (!result.success)
          throw new Error(result.failure?.message ?? 'The text could not be replaced.');
        changed += 1;
      }
    }
    return changed;
  };

  const decideChange = (decision: 'accept' | 'reject', id?: string) => {
    requireEditor();
    if (!ui) throw new Error('Wait for the document to finish opening.');
    const result = id
      ? decision === 'accept'
        ? ui.trackChanges.accept(id)
        : ui.trackChanges.reject(id)
      : decision === 'accept'
        ? ui.trackChanges.acceptAll()
        : ui.trackChanges.rejectAll();
    if (!result.success)
      throw new Error(result.failure?.message ?? 'The change could not be updated.');
  };

  return {
    get revision() {
      return editRevision;
    },
    capturePluginContext,
    captureProperFormatContext,
    createProperFormatCopy,
    createCleanCopy,
    createRedactedCopy,
    applyPluginReplacement,
    applyPluginInsertion,
    applyPluginFormattedReplacement,
    applyPluginFormattedInsertion,
    async applyPluginActions(actions, expectedRevision) {
      if (actions.length !== 1) {
        if (
          actions.length < 2 ||
          actions.length > 100 ||
          !actions.every((action) => action.kind === 'replace')
        )
          throw new Error('Apply one document action at a time, or up to 100 text replacements.');
        applyPluginReplacementBatch(actions, expectedRevision);
        return;
      }
      const action = actions[0];
      const editor = requireEditor();
      if (editor.doc.extract({}).revision !== expectedRevision)
        throw new Error('The document changed. Refresh the proposal before applying it.');
      if (action.kind === 'replace') applyPluginReplacement({ ...action, expectedRevision });
      else if (action.kind === 'insert') applyPluginInsertion({ ...action, expectedRevision });
      else if (action.kind === 'formattedReplace')
        applyPluginFormattedReplacement({ ...action, expectedRevision });
      else if (action.kind === 'formattedInsert')
        applyPluginFormattedInsertion({ ...action, expectedRevision });
      else if (action.kind === 'comment') {
        const target = validatePluginTarget(
          bodyEditor!.doc.extract({}).blocks,
          action.target,
          action.expectedText,
        );
        if (
          !target ||
          target.start.kind !== 'text' ||
          target.end.kind !== 'text' ||
          !action.text.trim()
        )
          throw new Error('The comment anchor or text is missing or unsupported.');
        const commentCapture: Parameters<SuperDocUI['comments']['createFromCapture']>[0] = {
          target: {
            kind: 'text',
            segments: [
              {
                blockId: target.start.blockId,
                range: { start: target.start.offset, end: target.end.offset },
              },
            ],
          },
        };
        checkComment(requireComments().createFromCapture(commentCapture, { text: action.text }));
      } else {
        if (!action.changeId.trim()) throw new Error('The tracked change is unavailable.');
        decideChange(action.decision, action.changeId);
      }
    },
    selectSection,
    async selectParagraph(index) {
      if (!bodyEditor) return;
      let seen = 0;
      let position: number | null = null;
      let end = 0;
      bodyEditor.state.doc.descendants((node, pos) => {
        if (position !== null) return false;
        if (node.type.name !== 'paragraph' && node.type.name !== 'heading') return true;
        seen += 1;
        if (seen === index) {
          position = pos;
          end = pos + node.nodeSize - 1;
        }
        return false;
      });
      if (position === null) return;
      followingCaret = false;
      const section = sectionAtPosition(sections, position);
      if (section) activate(section.id);
      await scrollToPosition(position + 1, end);
      scheduleMeasure();
    },
    async insertSection(input, belowId) {
      const editor = requireEditor();
      followingCaret = false;
      let insertedId: string | null = null;
      if (belowId) insertedId = insertBelowSection(editor, belowId, input);
      else {
        const target = input.placement === 'cursor' ? capturedTarget : undefined;
        if (input.placement === 'cursor' && !target)
          throw new Error('Click in the document to choose an insertion point.');
        const value = sectionHtml(input);
        const result = editor.doc.insert(
          target ? { type: 'html', value, target } : { type: 'html', value },
        );
        if (!result.success)
          throw new Error(result.failure?.message ?? 'Could not insert the section here.');
      }
      capturedTarget = null;
      events.onSelection(false);
      refresh();
      if (insertedId) await selectSection(insertedId);
    },
    async moveSection(id, direction) {
      followingCaret = false;
      moveDocumentSection(requireEditor(), id, direction);
      refresh();
      await selectSection(id);
    },
    deleteSection(id) {
      followingCaret = false;
      deleteDocumentSection(requireEditor(), id);
      capturedTarget = null;
      events.onSelection(false);
      refresh();
    },
    setReview(value) {
      reviewing = value;
      followingCaret = false;
      instance.setDocumentMode(
        events.readOnly || value || locked ? 'viewing' : tracking ? 'suggesting' : 'editing',
      );
      scheduleMeasure();
    },
    setCommenting(value) {
      canComment = value;
    },
    setLocked(value) {
      locked = value;
      instance.setDocumentMode(
        events.readOnly || reviewing || value ? 'viewing' : tracking ? 'suggesting' : 'editing',
      );
    },
    setTracking(enabled) {
      requireEditor();
      tracking = enabled;
      instance.setDocumentMode(enabled ? 'suggesting' : 'editing');
    },
    decideChange,
    async download(name) {
      const blob = await exportBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${name.replace(/\.docx$/i, '').replace(/[\\/:*?"<>|]/g, '-')}-draft.docx`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    },
    exportBlob,
    replaceText,
    observeComments(listener) {
      if (!initialized || destroyed || !ui) {
        listener([]);
        return () => {};
      }
      let active = true;
      const publish = () => {
        if (!active || destroyed || events.signal.aborted) return;
        try {
          // Native replies can bypass the pinned SDK's cached UI comment feed.
          const items = bodyEditor?.doc.comments.list().items ?? ui!.comments.getSnapshot().items;
          listener(commentThreadItems(items));
        } catch (reason) {
          events.onError(reason instanceof Error ? reason.message : 'Could not load comments');
        }
      };
      const refreshNativeComments = () => queueMicrotask(publish);
      nativeCommentListeners.add(refreshNativeComments);
      const unsubscribe = ui.comments.observe(publish);
      return () => {
        active = false;
        nativeCommentListeners.delete(refreshNativeComments);
        unsubscribe();
      };
    },
    commentSelectionRects() {
      return commentSelection?.quotedText ? (ui?.selection.getRects(commentSelection) ?? []) : [];
    },
    commentSelectionText() {
      return commentSelection?.quotedText ?? '';
    },
    createComment(text) {
      if (!commentSelection?.target || !commentSelection.quotedText)
        throw new Error('Select text in the document before sending a comment.');
      const cursorPosition = bodyEditor?.state.selection.to;
      checkComment(requireComments().createFromCapture(commentSelection, { text }));
      commentSelection = null;
      if (bodyEditor && cursorPosition !== undefined) {
        bodyEditor.commands.setTextSelection({ from: cursorPosition, to: cursorPosition });
        bodyEditor.view?.dom?.ownerDocument.getSelection()?.removeAllRanges();
      }
      events.onSelection(false);
    },
    replyComment(id, text) {
      checkComment(requireComments().reply(id, { text }));
    },
    resolveComment(id, resolved) {
      const comments = requireComments();
      checkComment(resolved ? comments.resolve(id) : comments.reopen(id));
      const resolvedTime = resolved ? Date.now() : null;
      // SuperDoc 1.46.3 updates status without updating the timestamp used by Word export.
      for (const item of comments.getSnapshot().items) {
        if (item.id !== id && item.parentCommentId !== id) continue;
        if (item.id !== id && (item.status === 'resolved') !== resolved)
          checkComment(resolved ? comments.resolve(item.id) : comments.reopen(item.id));
        const comment = instance.getComment(item.id);
        if (comment) comment.resolvedTime = resolvedTime;
      }
    },
    selectComment(id) {
      ui?.comments.setActive(id);
      void ui?.comments.scrollTo(id);
    },
    selectChange(id) {
      void ui?.trackChanges.scrollTo(id);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      initialized = false;
      cancelAnimationFrame(frame);
      nativeCommentListeners.clear();
      subscriptions.forEach((unsubscribe) => unsubscribe());
      ui?.destroy();
      resize.disconnect();
      host.removeEventListener('pointerdown', rememberFocus);
      host.removeEventListener('pointerup', rememberPoint);
      host.removeEventListener('click', activateCommentAtClick);
      host.removeEventListener('click', activateChangeAtClick);
      host.removeEventListener('keyup', rememberPoint);
      document.removeEventListener('scroll', scheduleMeasure, true);
      window.removeEventListener('resize', scheduleMeasure);
      instance.destroy();
      host.replaceChildren();
      toolbar.replaceChildren();
    },
  };
}
