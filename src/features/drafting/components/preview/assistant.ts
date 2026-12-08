import { resolveToken } from '../../document';
import type { PreviewCopy } from '../../preview-i18n';
import type { Draft, Locale, Template } from '../../types';

export type ChatChannel = 'assistant' | 'draft';
export type ChatMode = 'ask' | 'edit';

export interface ChatProposal {
  editKey: string;
  original: string;
  text: string;
  applied?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  proposal?: ChatProposal;
}

export interface Conversation {
  id: string;
  channel: ChatChannel;
  title: string;
  messages: ChatMessage[];
}

/** The clause the user selected in the document, as the assistant's edit target. */
export interface SelectedClause {
  rowKey: string;
  editKey: string;
  lang: Locale;
  text: string;
}

interface ReplyContext {
  template: Template;
  draft: Draft;
  locale: Locale;
  copy: PreviewCopy;
  docTypeLabel: string;
  openFindings: number;
  selected: SelectedClause | null;
}

/** Wording changes the mock "Ubah" mode can propose, in the clause's own language. */
function rewrite(prompt: string, clause: SelectedClause): string {
  const id = clause.lang === 'id';
  const text = clause.text.trim();
  if (/protekt|protect/i.test(prompt)) {
    return `${text} ${
      id
        ? 'Ketentuan ini tidak mengurangi hak masing-masing Pihak berdasarkan hukum yang berlaku.'
        : "This does not limit either Party's rights under applicable law."
    }`;
  }
  if (/jelas|clear/i.test(prompt)) {
    const lead = id ? 'Untuk menghindari keraguan, ' : 'For the avoidance of doubt, ';
    return lead + text.charAt(0).toLowerCase() + text.slice(1);
  }
  return text
    .replace(/,? ?dalam hal ini /g, ', ')
    .replace(/,? ?duly /g, ', ')
    .replace(/\s+/g, ' ');
}

/** Canned replies built from the draft — stands in for the document assistant API. */
export function mockReply(
  prompt: string,
  channel: ChatChannel,
  mode: ChatMode,
  ctx: ReplyContext,
): Omit<ChatMessage, 'id' | 'role'> {
  const { copy } = ctx;
  if (channel === 'draft') return { text: copy.draftAnswer };

  if (mode === 'edit') {
    if (!ctx.selected) return { text: copy.selectClauseFirst };
    const text = rewrite(prompt, ctx.selected);
    return {
      text: copy.proposal,
      proposal: { editKey: ctx.selected.editKey, original: ctx.selected.text, text },
    };
  }

  // Trailing dots are dropped so "Oracle, Inc." doesn't end a sentence as "Inc..".
  const value = (key: string) =>
    resolveToken(key, { template: ctx.template, draft: ctx.draft, lang: ctx.locale }).text.replace(
      /\.$/,
      '',
    );
  if (/ringkas|summar/i.test(prompt)) {
    return {
      text: copy.summaryAnswer({
        type: ctx.docTypeLabel,
        company: value('companyName'),
        party: value('partyName'),
        fee: value('fee'),
        term: value('duration'),
      }),
    };
  }
  if (/kewajiban|obligation/i.test(prompt)) {
    return { text: copy.obligationsAnswer(value('services'), value('payment')) };
  }
  if (/risiko|risk/i.test(prompt)) {
    return { text: copy.risksAnswer(ctx.openFindings, value('liability')) };
  }
  return { text: copy.mockAnswer };
}
