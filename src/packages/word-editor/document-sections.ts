import type { Editor } from 'superdoc/super-editor';
import type { SelectionTarget } from 'superdoc/ui';
import { sectionHtml, type SectionInput } from './section-content';

export type DocumentSection = {
  id: string;
  title: string;
  level: number;
  from: number;
  to: number;
  isIntroduction: boolean;
  canRestructure?: boolean;
};

type DocumentNode = Editor['state']['doc'];

function isShortBoldHeading(node: DocumentNode) {
  const text = node.textContent.trim();
  if (text.length > 100 || !/\p{L}/u.test(text) || /[.?!;:[\]{}]/.test(text)) return false;
  let bold = true;
  node.descendants((child) => {
    if (
      child.isText &&
      /[\p{L}\p{N}]/u.test(child.text ?? '') &&
      !child.marks.some((mark) => mark.type.name === 'bold')
    )
      bold = false;
  });
  return bold;
}

function cellParagraphs(cell: DocumentNode) {
  const paragraphs: DocumentNode[] = [];
  cell.forEach((child) => {
    if (child.textContent.trim()) paragraphs.push(child);
  });
  return paragraphs;
}

function isHeadingRow(row: DocumentNode) {
  let headings = 0;
  let body = false;
  row.forEach((cell) => {
    cellParagraphs(cell).forEach((paragraph) => {
      if (!/\p{L}/u.test(paragraph.textContent)) return;
      if (isShortBoldHeading(paragraph)) headings += 1;
      else body = true;
    });
  });
  return headings > 0 && !body;
}

function isTableHeading(doc: DocumentNode, paragraph: DocumentNode, from: number) {
  const position = doc.resolve(from);
  const cell = position.parent;
  if (!['tableCell', 'tableHeader'].includes(cell.type.name) || position.depth < 2) return false;
  const row = position.node(position.depth - 1);
  const table = position.node(position.depth - 2);
  const cellIndex = position.index(position.depth - 1);
  const paragraphs = cellParagraphs(cell);
  const paragraphIndex = paragraphs.indexOf(paragraph);
  if (
    paragraphIndex < 0 ||
    paragraphs.slice(0, paragraphIndex).some((node) => !isShortBoldHeading(node))
  )
    return false;

  const precedingCells = Array.from({ length: cellIndex }, (_, index) => row.child(index));
  const precedingLabels = precedingCells.filter((node) => /\p{L}/u.test(node.textContent));
  if (
    precedingLabels.some((node) => cellParagraphs(node).some((item) => !isShortBoldHeading(item)))
  )
    return false;
  const numbering = paragraph.attrs.paragraphProperties?.numberingProperties;
  if (numbering?.numId != null && Number(numbering.ilvl ?? 0) === 0) return true;
  if (
    precedingLabels.length === 0 &&
    precedingCells.some((node) => /^\s*(?:\d+|[IVXLCDM]+)[.)]?\s*$/i.test(node.textContent))
  )
    return true;
  if (paragraphs.slice(paragraphIndex + 1).some((node) => !isShortBoldHeading(node))) return true;
  if (!isHeadingRow(row)) return false;

  for (let index = position.index(position.depth - 2) + 1; index < table.childCount; index += 1) {
    const next = table.child(index);
    if (next.textContent.trim()) return !isHeadingRow(next);
  }
  return false;
}

/** Derives section ranges from the live DOCX model in the pinned SuperDoc 1.x engine. */
export function readSections(editor: Editor): DocumentSection[] {
  const paragraphs: { id: string; title: string; from: number; level: number }[] = [];
  const topLevel: typeof paragraphs = [];
  editor.state.doc.descendants((node, from, parent) => {
    const text = node.textContent.trim();
    if (!text) return false;
    const id = String(node.attrs.paraId || node.attrs.sdBlockId || `block-${from}`);
    if (parent === editor.state.doc) topLevel.push({ id, title: text, from, level: 0 });
    if (node.type.name !== 'paragraph' && node.type.name !== 'heading') return;
    const style = String(node.attrs.paragraphProperties?.styleId ?? '');
    const heading = /heading\s*([1-6])/i.exec(style);
    const outline = node.attrs.paragraphProperties?.outlineLvl;
    const outlineValue = typeof outline === 'object' && outline !== null ? outline.val : outline;
    const numberedHeading =
      text.length <= 100 &&
      !/[.?!;]$/.test(text) &&
      /^(?:bagian|part|pasal|article|section|clause)\s+(?:\d+|[IVXLCDM]+)(?:\s*[:–—-]|\s*$)/i.test(
        text,
      );
    const inferred = numberedHeading
      ? 1
      : isShortBoldHeading(node) && isTableHeading(editor.state.doc, node, from)
        ? 2
        : 0;
    const level =
      node.type.name === 'heading'
        ? Number(node.attrs.level ?? 1)
        : heading
          ? Number(heading[1])
          : outlineValue !== null && outlineValue !== undefined && Number(outlineValue) < 6
            ? Number(outlineValue) + 1
            : inferred;
    paragraphs.push({ id, title: text, from, level });
    return false;
  });
  const hasHeadings = paragraphs.some((block) => block.level > 0);
  const starts = hasHeadings ? paragraphs.filter((block) => block.level > 0) : topLevel;
  if (hasHeadings && topLevel[0] && starts[0].from > topLevel[0].from)
    starts.unshift({ ...topLevel[0], title: 'Document introduction', level: 0 });
  return starts.map((block, index) => {
    const to = starts[index + 1]?.from ?? editor.state.doc.content.size;
    return {
      ...block,
      title: block.title.length > 110 ? `${block.title.slice(0, 107)}…` : block.title,
      to,
      isIntroduction: hasHeadings && block.level === 0,
      canRestructure:
        editor.state.doc.resolve(block.from).depth === 0 &&
        editor.state.doc.resolve(to).depth === 0,
    };
  });
}

export function sectionAtPosition(sections: DocumentSection[], position: number) {
  return (
    sections.find((section) => position >= section.from && position < section.to) ?? sections.at(-1)
  );
}

function requireSection(editor: Editor, id: string) {
  const sections = readSections(editor);
  const index = sections.findIndex((section) => section.id === id);
  if (index < 0) throw new Error('This section has changed. Select it again before continuing.');
  return { section: sections[index], sections, index };
}

export function insertBelowSection(
  editor: Editor,
  id: string,
  input: Pick<SectionInput, 'title' | 'body' | 'level'>,
) {
  const { section, sections, index } = requireSection(editor, id);
  if (section.canRestructure === false)
    throw new Error('Edit sections inside a table using the document editor.');
  const next = sections[index + 1];
  let target: SelectionTarget | undefined;
  if (next) {
    // Styled paragraphs use the Document API’s canonical heading address.
    const node = editor.doc.getNodeById({ nodeId: next.id }).address;
    if (node.kind !== 'block')
      throw new Error('This section does not have a valid insertion boundary.');
    if (node.nodeType !== 'paragraph' && node.nodeType !== 'heading' && node.nodeType !== 'table')
      throw new Error('Insert at a paragraph, heading, or table boundary.');
    const point: SelectionTarget['start'] = {
      kind: 'nodeEdge',
      node: { ...node, nodeType: node.nodeType },
      edge: 'before',
    };
    target = { kind: 'selection', start: point, end: point };
  }
  const value = sectionHtml({ ...input, placement: 'end' });
  const result = editor.doc.insert(
    target ? { type: 'html', value, target } : { type: 'html', value },
  );
  if (!result.success)
    throw new Error(result.failure?.message ?? 'The section could not be inserted here.');
  const inserted = readSections(editor).find(
    (item) => item.from >= section.to && item.title === input.title.trim(),
  );
  return inserted?.id ?? null;
}

export function moveDocumentSection(editor: Editor, id: string, direction: 'up' | 'down') {
  const { section, sections, index } = requireSection(editor, id);
  const neighbor = sections[index + (direction === 'up' ? -1 : 1)];
  if (
    !neighbor ||
    section.isIntroduction ||
    neighbor.isIntroduction ||
    section.canRestructure === false ||
    neighbor.canRestructure === false
  )
    throw new Error('This section cannot move further in that direction.');
  // A single transaction keeps the original nodes, marks, tables, and history.
  const state = editor.state;
  const content = state.doc.slice(section.from, section.to).content;
  const destination =
    direction === 'up' ? neighbor.from : neighbor.to - (section.to - section.from);
  editor.dispatch(state.tr.delete(section.from, section.to).insert(destination, content));
}

export function deleteDocumentSection(editor: Editor, id: string) {
  const { section } = requireSection(editor, id);
  if (section.canRestructure === false)
    throw new Error('Edit sections inside a table using the document editor.');
  editor.dispatch(editor.state.tr.delete(section.from, section.to));
}
