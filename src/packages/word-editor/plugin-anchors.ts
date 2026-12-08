import type { SelectionTarget } from 'superdoc/ui';

export type PluginDocumentBlock = {
  nodeId: string;
  text: string;
  tableContext?: unknown;
  deletedRanges?: Array<{ start: number; end: number }>;
};

export function resolvePluginAnchor(
  blocks: PluginDocumentBlock[],
  expectedText: string,
  anchorId?: string,
): SelectionTarget | null {
  if (!expectedText) return null;
  const candidates = blocks.filter(
    (block) => (!anchorId || block.nodeId === anchorId) && !block.tableContext,
  );
  const matches = candidates.flatMap((block) => {
    const start = block.text.indexOf(expectedText);
    if (start < 0) return [];
    if (block.text.indexOf(expectedText, start + 1) >= 0) return [{ block, start: -1 }];
    return [{ block, start }];
  });
  if (matches.length !== 1 || matches[0].start < 0) return null;
  const { block, start } = matches[0];
  return {
    kind: 'selection',
    start: { kind: 'text', blockId: block.nodeId, offset: start },
    end: { kind: 'text', blockId: block.nodeId, offset: start + expectedText.length },
  };
}

export function validatePluginTarget(
  blocks: PluginDocumentBlock[],
  target: SelectionTarget,
  expectedText: string,
): SelectionTarget | null {
  if (target.kind !== 'selection') return null;
  const { start, end } = target;
  if (start.kind !== 'text' || end.kind !== 'text' || start.blockId !== end.blockId) return null;
  if (
    target.story?.storyType === 'footnote' ||
    target.story?.storyType === 'endnote' ||
    target.story?.storyType === 'headerFooterPart' ||
    target.story?.storyType === 'headerFooterSlot' ||
    target.story?.storyType === 'textbox' ||
    (start.story?.storyType !== undefined && start.story.storyType !== 'body') ||
    (end.story?.storyType !== undefined && end.story.storyType !== 'body')
  )
    return null;
  const block = blocks.find(({ nodeId }) => nodeId === start.blockId);
  if (
    !block ||
    block.tableContext ||
    start.offset < 0 ||
    end.offset < start.offset ||
    end.offset > block.text.length
  )
    return null;
  return block.text.slice(start.offset, end.offset) === expectedText ? target : null;
}
