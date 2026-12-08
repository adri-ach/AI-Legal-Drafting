import { resolveToken, type TokenContext } from '../../document';
import type { NpwpConflicts } from '../../progress';
import type { DocBlock, Draft, Locale, Party, Template } from '../../types';
import { clauseTokens, parseClause } from '../../utils';

/**
 * Building blocks shared by the drafting preview (step 0) and the editable preview (step 1):
 * template blocks expanded into rows, and clause text with live, clickable values.
 */

/** One rendered row: a block, expanded per counterparty when it repeats. */
export interface Row {
  key: string;
  block: DocBlock;
  party?: Party;
  conflictNpwp: string | null;
}

export function expandRows(template: Template, draft: Draft, conflicts: NpwpConflicts): Row[] {
  return template.blocks.flatMap((block, index) => {
    const key = block.key ?? String(index);
    if (block.repeat !== 'parties') {
      const conflictNpwp = block.conflict === 'company' ? conflicts.company : null;
      return [{ key, block, conflictNpwp }];
    }
    const parties: Array<Party | undefined> = draft.parties.length ? draft.parties : [undefined];
    return parties.map((party, partyIndex) => ({
      key: `${key}-${party?.id ?? partyIndex}`,
      block,
      party,
      conflictNpwp: party ? (conflicts.parties.get(party.id) ?? null) : null,
    }));
  });
}

export const BLOCK_CLASS: Record<DocBlock['type'], string> = {
  title: 'text-center text-[12px] font-bold',
  center: 'text-center text-[11px] text-link',
  heading: 'pt-1 text-[11px] font-bold uppercase',
  sub: 'text-[11px] font-bold',
  p: 'text-justify text-[11px]',
};

/** A clause as plain text — what edits start from and what exports contain. */
export function clausePlainText(text: string, ctx: TokenContext): string {
  return parseClause(text)
    .map((segment) => (segment.kind === 'text' ? segment.text : resolveToken(segment.id, ctx).text))
    .join('');
}

/** DOM ids of the inputs a row's values come from (for highlight and jump). */
export function rowTargets(row: Row, template: Template, draft: Draft, lang: Locale) {
  return new Set(
    clauseTokens(row.block.id).map(
      (id) => resolveToken(id, { template, draft, lang, party: row.party }).target,
    ),
  );
}

export const editKey = (row: Row, lang: Locale) => `${row.key}:${lang}`;

/** Rendered A4 page, in px. Stamp positions are stored in this space. */
export const PAGE_SIZE = { width: 560, height: 792 };
/** Rough line budget per page at 11px/2.0 line height inside the page padding. */
const LINES_PER_PAGE = 30;
const CHARS_PER_LINE = 92;

/** One exported line — the shape `documentLines` in export.ts returns. */
type Line = { type: DocBlock['type']; text: string };

/** Splits the exported lines into A4 pages by estimated height — a stand-in for the PDF. */
export function paginate(lines: Line[]): Line[][] {
  const pages: Line[][] = [[]];
  let used = 0;
  for (const line of lines) {
    const cost = Math.ceil(Math.max(line.text.length, 1) / CHARS_PER_LINE) + 1;
    if (used + cost > LINES_PER_PAGE && pages[pages.length - 1].length) {
      pages.push([]);
      used = 0;
    }
    pages[pages.length - 1].push(line);
    used += cost;
  }
  return pages;
}
