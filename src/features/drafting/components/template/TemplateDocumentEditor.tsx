import { useEffect, type RefObject } from 'react';
import '@business-control-ui/word-editor/style.css';
import { useFlowCopy } from '../../flow-i18n';

interface TemplateDocumentEditorProps {
  /** SuperDoc host from `useTemplateEditor`. */
  hostRef: RefObject<HTMLDivElement | null>;
  ready: boolean;
  error: string;
  /** Placeholder to highlight and scroll to (a field opened in the panel); `nonce` re-triggers. */
  activeKey?: { key: string; nonce: number } | null;
  /** Called with the placeholder key when a `{{key}}` in the document is clicked. */
  onPlaceholderClick?(key: string): void;
}

const PLACEHOLDER = /\{\{\s*([\w.-]+)\s*\}\}/g;

/** Text offset of `node:offset` within `block`. */
function offsetIn(block: Node, node: Node, offset: number) {
  const range = document.createRange();
  range.setStart(block, 0);
  range.setEnd(node, offset);
  return range.toString().length;
}

/**
 * The `{{key}}` under the pointer, if any. The editor may split a placeholder across several
 * text runs, so this widens from the clicked text node to its ancestors until one holds it.
 */
function placeholderKeyAt(x: number, y: number, host: HTMLElement): string | null {
  const caret = document.caretRangeFromPoint?.(x, y);
  if (!caret || !host.contains(caret.startContainer)) return null;
  let block: Node | null = caret.startContainer;
  for (let depth = 0; block && depth < 5 && host.contains(block); depth += 1) {
    const text = block.textContent ?? '';
    const at = offsetIn(block, caret.startContainer, caret.startOffset);
    for (const match of text.matchAll(PLACEHOLDER)) {
      const start = match.index ?? 0;
      if (at >= start && at <= start + match[0].length) return match[1];
    }
    block = block.parentNode;
  }
  return null;
}

const HIGHLIGHT = 'template-active-placeholder';

/** Ranges of every `{{key}}` painted in the host, found across its text runs. */
function placeholderRanges(host: HTMLElement, key: string): Range[] {
  const nodes: { node: Text; start: number }[] = [];
  let text = '';
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    nodes.push({ node: node as Text, start: text.length });
    text += node.textContent ?? '';
  }
  const pattern = new RegExp(
    `\\{\\{\\s*${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\}\\}`,
    'g',
  );
  const locate = (offset: number) => {
    const found = [...nodes].reverse().find((entry) => entry.start <= offset);
    return found && { node: found.node, offset: offset - found.start };
  };
  return [...text.matchAll(pattern)].flatMap((match) => {
    const from = locate(match.index ?? 0);
    const to = locate((match.index ?? 0) + match[0].length - 1);
    if (!from || !to) return [];
    const range = document.createRange();
    range.setStart(from.node, from.offset);
    range.setEnd(to.node, to.offset + 1);
    return [range];
  });
}

/**
 * The uploaded template's pages on the workspace canvas, like the draft editor's document: no
 * frame, just the white sheet on the page background. Toolbar and "Save template" live in the
 * page's header and toolbar row.
 */
export function TemplateDocumentEditor({
  hostRef,
  ready,
  error,
  activeKey,
  onPlaceholderClick,
}: TemplateDocumentEditorProps) {
  const { copy } = useFlowCopy();
  // A field opened in the panel marks its `{{key}}` in the document and scrolls it into view.
  // Uses the CSS Custom Highlight API, so the editor's own DOM is never touched.
  useEffect(() => {
    const host = hostRef.current;
    const highlights = typeof CSS !== 'undefined' ? CSS.highlights : undefined;
    if (!highlights || typeof Highlight === 'undefined') return;
    highlights.delete(HIGHLIGHT);
    if (!ready || !host || !activeKey?.key) return;
    const ranges = placeholderRanges(host, activeKey.key);
    if (!ranges.length) return;
    highlights.set(HIGHLIGHT, new Highlight(...ranges));
    ranges[0].startContainer.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return () => {
      highlights.delete(HIGHLIGHT);
    };
  }, [activeKey, hostRef, ready]);
  return (
    <div className="relative min-h-[420px] min-w-0 overflow-auto [scrollbar-gutter:stable]">
      <div
        ref={hostRef}
        id="template-word-editor"
        className="word-editor"
        // Placeholders act like the editor page's values: pointer cursor on hover, click to jump.
        onMouseMove={(event) => {
          if (!onPlaceholderClick || !hostRef.current) return;
          const key = placeholderKeyAt(event.clientX, event.clientY, hostRef.current);
          hostRef.current.style.cursor = key ? 'pointer' : '';
        }}
        onClick={(event) => {
          if (!onPlaceholderClick || !hostRef.current) return;
          const key = placeholderKeyAt(event.clientX, event.clientY, hostRef.current);
          if (key) onPlaceholderClick(key);
        }}
      />
      {!ready && (
        <div className="bg-neutral-75 absolute inset-0 grid place-content-center p-8 text-center text-sm text-neutral-600">
          {error || copy.openingTemplate}
        </div>
      )}
    </div>
  );
}
